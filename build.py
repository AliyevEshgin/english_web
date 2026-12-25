"""Build two self-contained Folio editions using Python 3, offline.

The public build uses an explicit list of files. Never serve this source
directory or the private build. Only the generated Web folder is public.
"""
from base64 import b64encode
from pathlib import Path
from urllib.parse import urlparse
import gzip, json, re, sys

root = Path(__file__).resolve().parent
output = root.parent
def read(name):
    return (root/name).read_text(encoding='utf-8-sig')
def load(name):
    return json.loads(read(name))
def js(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def asset(name):
    return b64encode((root/'assets'/name).read_bytes()).decode('ascii')

def account_settings():
    # These two values identify the Firebase project and are not secrets.
    # Access is controlled by the password and firestore.rules.
    s=load('data/account.json')
    if not s['apiKey'] and not s['projectId']:
        return None
    assert re.fullmatch(r'[\w-]+',s['apiKey']) and re.fullmatch(r'[a-z][a-z0-9-]+',s['projectId']), 'Check data/account.json'
    return {'apiKey':s['apiKey'],'projectId':s['projectId']}

def packed(name):
    text=read(name).replace('\r\n','\n').encode('utf-8')
    return b64encode(gzip.compress(text,9,mtime=0)).decode('ascii')

def title(s):
    s=re.sub(r' - Quiz \(Online Exercise With Answers\)| - ESL Vocabulary Exercises| - Online Exercises','',s,flags=re.I)
    s=re.sub(r'Test Exercises - Multiple Choice Questions With Answers - Advanced Level','· Advanced',s,flags=re.I)
    s=re.sub(r'Advanced Level MCQs? Test With Answers','· Advanced practice',s,flags=re.I)
    s=re.sub(r'Advanced Level Test','· Advanced',s,flags=re.I)
    s=re.sub(r' MCQs? Test With Answers| With Answers','',s,flags=re.I)
    return re.sub(r'\s+',' ',s).strip()

def add_quote(word,quote):
    # A quotation becomes the first sentence, unless the meaning already opens with one.
    sense=word['senses'][quote['sense']]
    new={k:quote[k] for k in ('line','hint','form','ref') if k in quote}
    if sense.get('ref'):
        sense['extra']=[new]+sense.get('extra',[])
        return
    old={k:sense.pop(k) for k in ('line','hint','form','reading') if k in sense}
    sense['extra']=[{**old,'ref':None}]+sense.get('extra',[])
    sense.update(new)

def make(public):
    bank=load('data/words.json')+load('data/phrasal-verbs.json')
    terms=[w['term'].lower() for w in bank]
    assert len(terms)==len(set(terms)), 'A term appears twice in the word lists'
    tests=load('data/original.json')['tests']
    talks=load('data/replies.json')
    assert len(talks)==len({t['id'] for t in talks})
    for t in talks:
        assert set(t)=={'id','group','who','place','tone','question','replies'} and len(t['replies'])==2 and all(r.strip() for r in t['replies'])
    links=load('data/links.json') if public else []
    for link in links:
        assert set(link)=={'id','url','topic','title'}
        assert urlparse(link['url']).scheme=='https' and urlparse(link['url']).hostname in ('www.englishtestsonline.com','englishtestsonline.com')
    if public:
        alternatives=load('data/original-lines.json')
        for w in bank:
            if w['term'] in {'make use of','excerpt','literature survey','voltage surge','compressor','outsource'}:
                s=w['senses'][0]
                s['line']=alternatives[w['term']]
                s['hint']=s['meaning']
                s.pop('ref',None)
    else:
        source=Path(read('private/pdf-folder.txt').strip())
        for t in load('private/imported.json')['tests']:
            t['uri']=(source/t['file']).as_uri()
            t['title']=title(t['title'])
            tests.append(t)
        # Questions from the owner's notes. Optional, private, and never in the public build.
        if (root/'private/notes.json').exists():
            tests+=[{**t,'mine':True} for t in load('private/notes.json')['tests']]
        # Quotations from the owner's books. Optional, private, and never in the public build.
        if (root/'private/quotes.json').exists():
            byterm={w['term']:w for w in bank}
            for q in load('private/quotes.json'):
                add_quote(byterm[q['term']],q)
    assert len(tests)==len({t['id'] for t in tests})
    for t in tests:
        assert isinstance(t['id'],str) and t['questions']
        for i,q in enumerate(t['questions']):
            assert i+1==q['n'] and q['text'].strip() and 2<=len(q['choices'])<=10
            assert 0<=q['answer']<len(q['choices']) and all(c.strip() for c in q['choices'])
    for w in bank:
        for s in w['senses']:
            for line in [s]+s.get('extra',[]):
                assert line['line'].count('|')==1 and line['hint'] and len(set([w['term']]+line.get('choices',s['choices'])))==5, w['term']
    data='const localEdition='+js(not public)+';\nconst base='+js(bank)+';\nconst items='+js(tests)+';\nconst partners='+js(links)+';\nconst talks='+js(talks)+';\nconst cloud='+js(account_settings())+';\nconst sounds='+js(packed('data/pronunciations.txt'))+';\nconst dictionary='+js(packed('data/definitions.txt'))+';\n'
    app='\n'.join(read('app/'+p+'.js') for p in ['readings','gloss','core','history','pronounce','define','replies','quiz','library','test-runner','merge','account','questions','events'])
    css='\n'.join(read('app/'+p+'.css') for p in ['style','more','tests'])
    page=read('app/page.html').replace('/*style*/',css).replace('/*app*/',app)
    page=page.replace('/*prompts*/',js(load('assets/art.json'))).replace('/*licenses*/',js([read('assets/newsreader.txt'),read('assets/dmsans.txt'),read('assets/cmudict.txt'),read('assets/wordnet.txt')]))
    for f in ('DMSans','Newsreader','NewsreaderI'):
        page=page.replace('FONT_'+f+'!',asset(f+'.woff2'))
    for f in ('petersburg','meadow','observatory','village-easy','village-medium','village-hard'):
        page=page.replace('ART_'+f+'!',asset(f+'.webp'))
    page=page.replace('/*deck*/',data)
    if public:
        assert all(s not in page.lower() for s in ['file:///','onedrive','c:\\users','"keypage":','"printedanswer":','"uri":','"file":','"files":','"mine":'])
        target=output/'Web'/'index.html'
    else:
        target=output/'Folio.html'
    target.parent.mkdir(exist_ok=True)
    target.write_text(page,encoding='utf-8')
    print(target, len(tests),'built-in tests,',sum(len(t['questions']) for t in tests),'items,',len(links),'links')

if __name__=='__main__':
    if '--web-only' not in sys.argv:
        make(False)
    make(True)

