"""Rebuild data/definitions.txt, the short meanings shown for answer choices.

Usage: python tools/make_definitions.py <WordNet dict folder> <SCOWL folder>

The first argument is the folder with WordNet 3.1's data.* and index.* files,
for example package/dict in the npm package wordnet-db@3.1.14. The second is a
folder of SCOWL word lists in JSON, such as package in wordlist-english. SCOWL,
up to size 50, only decides which words are common enough to include. Each output line is
    word<TAB>pos + frequency:meaning|pos + frequency:meaning ...
with the most frequent meanings first. The pos letters are n, v, a and r (adverb).
"""
from pathlib import Path
import json, re, sys

root=Path(__file__).resolve().parent.parent
wordnet,scowl=Path(sys.argv[1]),Path(sys.argv[2])
most=3          # meanings kept for one word
longest=110     # characters in one meaning
# Meanings that do not belong in a study app.
unwanted=re.compile(r'\b(vulgar|obscene|slur|disparaging|derogatory|offensive (term|name|word)|ethnic|sexual(ly)?|intercourse|genital|penis|vagina|prostitute|copulat\w*)\b',re.I)

common={w.lower() for f in scowl.glob('*.json') if re.search(r'-(10|20|35|40|50)$',f.stem)
        for words in [json.loads(f.read_text(encoding='utf-8'))] for w in (words if isinstance(words,list) else [x for v in words.values() for x in v])}
files={'n':'noun','v':'verb','a':'adj','r':'adv'}
letter={'1':'n','2':'v','3':'a','4':'r','5':'a'}

counts={}
for line in open(wordnet/'index.sense',encoding='utf-8'):
    key,offset,_,count=line.split()
    word,rest=key.split('%')
    counts[word,letter[rest[0]],offset]=int(count)

def shorten(gloss):
    text=re.split(r';\s*"',gloss.strip())[0].strip().rstrip(';:, ')
    text=re.sub(r'^\((?!of |used |usually )[^)]*\)\s*','',text) or text
    while len(text)>longest and '; ' in text:
        text=text.rsplit('; ',1)[0]
    return text.replace('|','/').replace('\t',' ')

entries={}
for pos,name in files.items():
    data={}
    for line in open(wordnet/f'data.{name}',encoding='utf-8'):
        if line.startswith('  '):continue
        head,gloss=line.split(' | ',1)
        parts=head.split()
        written=[re.sub(r'\((a|p|ip)\)$','',w) for w in parts[4:4+2*int(parts[3],16):2]]
        data[parts[0]]=(written,gloss)
    for line in open(wordnet/f'index.{name}',encoding='utf-8'):
        if line.startswith('  '):continue
        parts=line.split()
        word,total=parts[0],int(parts[2])
        for rank,offset in enumerate(parts[-total:]):
            written,gloss=data[offset]
            # Skip names, which are the capitalized spellings.
            if word not in written or unwanted.search(gloss):continue
            count=counts.get((word,pos,offset),0)
            entries.setdefault(word.replace('_',' '),[]).append((-count,rank,pos,shorten(gloss)))

def wanted(word,senses):
    if not re.fullmatch(r"[a-z][a-z' -]*",word):return False
    if ' ' not in word:return word in common or ('-' in word and all(p in common for p in word.split('-')))
    return any(s[2]!='n' for s in senses) or any(s[0] for s in senses)

lines=[]
for word in sorted(entries):
    senses=sorted(entries[word])
    if not wanted(word,senses):continue
    seen,kept=set(),[]
    for count,_,pos,text in senses:
        # Keep the three most frequent, and at least one for each part of speech.
        # Keep only one that WordNet never found in use.
        same=any(k[0]==pos for k in kept)
        if text in seen or (same and (len(kept)>=most or (count==0 and any(k[1]=='0' for k in kept)))):continue
        seen.add(text);kept.append(f'{pos}{-count}:{text}')
    lines.append(word+'\t'+'|'.join(kept))
(root/'data/definitions.txt').write_text('\n'.join(lines)+'\n',encoding='utf-8',newline='\n')
print(len(lines),'words')
