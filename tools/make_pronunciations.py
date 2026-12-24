"""Rebuild data/pronunciations.txt. Not needed for a normal build.

pip install cmudict wordfreq
python tools/make_pronunciations.py

Converts the American pronunciations in the CMU Pronouncing Dictionary to
the phonetic alphabet (IPA) used by learner's dictionaries. Very rare words
and most proper names are dropped by a word-frequency cutoff.
"""
from pathlib import Path
import cmudict, re
from wordfreq import zipf_frequency

target = Path(__file__).resolve().parent.parent/'data'
vowels = {'AA':'ɑː','AE':'æ','AH':'ʌ','AO':'ɔː','AW':'aʊ','AY':'aɪ','EH':'e','ER':'ɝː','EY':'eɪ',
          'IH':'ɪ','IY':'iː','OW':'oʊ','OY':'ɔɪ','UH':'ʊ','UW':'uː'}
weak = {'AH':'ə','ER':'ɚ','IY':'i','UW':'u'}
consonants = {'B':'b','CH':'tʃ','D':'d','DH':'ð','F':'f','G':'ɡ','HH':'h','JH':'dʒ','K':'k','L':'l','M':'m','N':'n',
              'NG':'ŋ','P':'p','R':'r','S':'s','SH':'ʃ','T':'t','TH':'θ','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
# Consonant groups that can begin an English syllable, to place stress marks.
onsets = set('''P L|P R|B L|B R|T R|D R|K L|K R|G L|G R|F L|F R|TH R|SH R|S L|S W|S M|S N|S P|S T|S K|T W|D W|K W|G W|HH W
P Y|B Y|K Y|G Y|M Y|F Y|V Y|HH Y|S P L|S P R|S T R|S K R|S K W|S P Y|S K Y'''.replace('\n','|').split('|'))

def ipa(phones):
    at = [i for i,p in enumerate(phones) if p[-1].isdigit()]
    marks = {}
    for n,i in enumerate(at):
        start = 0
        if n:
            start = i
            before = at[n-1]+1
            while start > before:
                group = phones[start-1:i]
                if (len(group)==1 and group[0]!='NG') or ' '.join(group) in onsets:
                    start -= 1
                else:
                    break
        if len(at)>1 and phones[i][-1]!='0':
            marks[start] = 'ˈ' if phones[i][-1]=='1' else 'ˌ'
    out = ''
    for i,p in enumerate(phones):
        out += marks.get(i,'')
        if p[-1].isdigit():
            out += weak.get(p[:-1],vowels[p[:-1]]) if p[-1]=='0' else vowels[p[:-1]]
        else:
            out += consonants[p]
    return out

def spoken(found):
    """The first pronunciation, plus the next one that is clearly different."""
    def loose(s):
        return re.sub('[ɪiuʌ]','ə',s.replace('ː','').replace('ˌ','').replace('ɝ','ɚ'))
    def shortened(a,b):
        # A dropped consonant or weak vowel, as in "don't" or "wrangling".
        letters = iter(a.replace('ˈ',''))
        dropped = ''
        for c in b.replace('ˈ',''):
            for x in letters:
                if x==c:
                    break
                dropped += x
            else:
                return False
        return not set(dropped+''.join(letters)) & set('aæɑeɔoʊɚ')
    first,*rest = map(ipa,found)
    for other in rest:
        a,b = loose(first),loose(other)
        same_stress = (a.find('ˈ')<=0)==(b.find('ˈ')<=0)
        if a!=b and not (same_stress and (shortened(a,b) or shortened(b,a))):
            return first+'|'+other
    return first

if __name__=='__main__':
    lines = []
    for word,found in sorted(cmudict.dict().items()):
        if not re.fullmatch(r"[a-z]+('[a-z]+)?",word) or word.endswith("'s") or zipf_frequency(word,'en')<1.3:
            continue
        lines.append(word+' '+spoken(found))
    (target/'pronunciations.txt').write_text('\n'.join(lines)+'\n',encoding='utf-8',newline='\n')
    (Path(__file__).resolve().parent.parent/'assets'/'cmudict.txt').write_text(cmudict.license_string(),encoding='utf-8',newline='\n')
    print(len(lines),'words')
