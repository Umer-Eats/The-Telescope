const fs=require('fs');const papers=JSON.parse(fs.readFileSync('tmp/pdfs/imported.json','utf8'));const segmenter=new Intl.Segmenter('en',{granularity:'sentence'});
for(const [id,p] of Object.entries(papers)){for(const d of p.documents){let n=0;d.paragraphs=d.paragraphs.map(text=>Array.from(segmenter.segment(text),x=>({id:d.id+(++n),text:x.segment.trim()})));} console.log('\n'+id);for(const d of p.documents)for(const para of d.paragraphs)for(const s of para)console.log(s.id,s.text);}
fs.writeFileSync('src/content/papers/past-paper-content.json',JSON.stringify(papers,null,2)+'\n');
