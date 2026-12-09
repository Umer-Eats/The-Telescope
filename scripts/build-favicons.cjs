// Rasterize the original vector logo for browser tabs, bookmarks and search icons.
const fs=require('node:fs'),sharp=require('sharp');
(async()=>{
  const sizes=[16,32,48,96,180,192,512];
  const icons=[];
  for(const size of sizes){
    const png=await sharp('public/telescope-logo.svg',{density:288}).resize(size,size,{kernel:'nearest'}).png().toBuffer();
    fs.writeFileSync(`public/favicon-${size}.png`,png);
    if(size<=48)icons.push({size,png});
  }
  const header=Buffer.alloc(6+icons.length*16);header.writeUInt16LE(1,2);header.writeUInt16LE(icons.length,4);
  let offset=header.length;
  icons.forEach(({size,png},i)=>{const p=6+i*16;header[p]=header[p+1]=size;header.writeUInt16LE(1,p+4);header.writeUInt16LE(32,p+6);header.writeUInt32LE(png.length,p+8);header.writeUInt32LE(offset,p+12);offset+=png.length;});
  fs.writeFileSync('public/favicon.ico',Buffer.concat([header,...icons.map(i=>i.png)]));
  console.log('Built pixel logo favicons: 16, 32, 48, 96, 180, 192, 512px and ICO.');
})().catch(e=>{console.error(e);process.exitCode=1;});
