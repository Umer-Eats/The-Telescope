import json, re, pathlib, shutil, pdfplumber

ROOT = pathlib.Path('.')
names = ['9239-s23-11','9239-s23-12','9239-s23-13','9239-w24-12','9239-s25-13']
starts = {
 '9239-s23-11': ['Adulthood', 'The public'],
 '9239-s23-12': ['Over the past', 'Throughout'],
 '9239-s23-13': ['Greece and', 'Often,'],
 '9239-w24-12': ['A high vaccination', 'Visitors have'],
 '9239-s25-13': ['Lithium is', 'The South American'],
}
output = {}
for name in names:
 folder = ROOT/'tmp/pdfs'/name
 dest = ROOT/'public/papers'/name
 dest.mkdir(parents=True,exist_ok=True)
 for kind, target in [('qp','question-paper'),('in','documents'),('ms','mark-scheme')]:
  shutil.copyfile(folder/(kind+'.pdf'),dest/(target+'.pdf'))
 with pdfplumber.open(folder/'in.pdf') as pdf:
  documents = []
  for i, letter in enumerate(['A','B']):
   lines = pdf.pages[i+1].extract_text_lines()
   lines = [l for l in lines if l['top'] > 40 and l['bottom'] < 810]
   start = next(j for j,l in enumerate(lines) if l['text'].startswith(starts[name][i]))
   heading = next(j for j,l in enumerate(lines) if l['text'].startswith('Document '+letter))
   source = ' '.join(l['text'] for l in lines[heading:start])
   source = re.sub(r'^Document [AB]:?\s*', '', source)
   paras = []
   for line in lines[start:]:
    if line['text'].startswith('©'): break
    if not paras or line['top']-previous['bottom'] > 5:
     paras.append(line['text'])
    else: paras[-1] += ('' if paras[-1].endswith('-') else ' ')+line['text']
    previous = line
   documents.append({'id':letter,'label':'Document '+letter,'source':source,'paragraphs':paras})
  intro = re.search(r'The following documents.*?paper\.',pdf.pages[1].extract_text(),re.S).group(0)
 qp = (folder/'qp.txt').read_text(encoding='utf-8')
 question_text = qp.split('1 Study Documents A and B.')[1].split('©')[0]
 a,b = question_text.split('(b)',1)
 b,rest = b.split('2 Study Document A.',1)
 q2,q3 = rest.split('3 Study Documents A and B.',1)
 clean = lambda s: re.sub(r'\s+',' ',re.sub(r'\[\d+\]','',s)).strip()
 ms = (folder/'ms.txt').read_text(encoding='utf-8')
 # Strip repeated running page furniture, retaining all actual marking content.
 ms = '\n'.join(l for l in ms.splitlines() if not re.match(r'^(9239/|©|PUBLISHED$|Question Answer Marks$)',l))
 q2start = (ms.index('Instructions for Question 2') if 'Instructions for Question 2' in ms else ms.index('Marking grid for Question 2'))
 q3start = ms.index('Instructions for Question 3')
 marking = {'q1a':ms[ms.index('1(a)'):ms.index('1(b)') if '1(b)' in ms else ms.index('(1b)')], 'q1b':ms[ms.index('1(b)') if '1(b)' in ms else ms.index('(1b)'):q2start], 'q2':ms[q2start:q3start], 'q3':ms[q3start:],
            'q2grid':ms[q2start:q3start],
            'q3grid':ms[ms.index('Marking grid for Question 3'):]}
 output[name] = {'intro':clean(intro),'documents':documents,
  'questions':{'q1a':clean(a.replace('(a)','',1)),'q1b':clean(b),'q2':clean(q2),'q2extra':'','q3':clean(q3)},
  'marking':marking}
(ROOT/'tmp/pdfs/imported.json').write_text(json.dumps(output,ensure_ascii=False,indent=2),encoding='utf-8')
print('Imported',len(output),'complete exam packs')


