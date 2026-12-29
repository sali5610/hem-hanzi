import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {audit} from '../scripts/course-quality.mjs'
const root=mkdtempSync(join(tmpdir(),'course-quality-'))
const image=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
const audio=Buffer.alloc(1644)
audio.write('RIFF');audio.writeUInt32LE(audio.length-8,4);audio.write('WAVEfmt ',8)
audio.writeUInt32LE(16,16);audio.writeUInt16LE(1,20);audio.writeUInt16LE(1,22)
audio.writeUInt32LE(8000,24);audio.writeUInt32LE(16000,28);audio.writeUInt16LE(2,32)
audio.writeUInt16LE(16,34);audio.write('data',36);audio.writeUInt32LE(1600,40)
audio.writeInt16LE(4000,50)
const c={h:'好人',traditional:'好人',p:'hǎo rén',m:'người tốt',lesson:'hsk2/1',kind:'word',category:'people',
 senseId:'fixture-good',pos:'Danh từ chỉ người',mnemonic:'Hình dung người đang giúp đỡ.',image:'a.png',audio:'a.wav',
 compoundExplanation:'好 bổ nghĩa cho 人, chỉ một người tốt.',example:'他是好人。',translation:'Anh ấy là người tốt.'}
const task=(text,tokens,structure,pinyin,translation)=>({text,tokens,structure,pinyin,translation,keys:[c.senseId],roles:tokens.map(()=>[1])})
const practice={
 easy:[task('好人！',[c.senseId],'noun','Hǎo rén!','Người tốt!')],
 medium:[task('他是好人。',['他','是',c.senseId],'affirmative','Tā shì hǎo rén.','Anh ấy là người tốt.')],
 hard:[task('他也是好人吗？',['他','也','是',c.senseId,'吗'],'question','Tā yě shì hǎo rén ma?','Anh ấy cũng là người tốt à?')]}
const data={version:1,lessons:[{id:c.lesson,number:1,name:'Mẫu',targets:[c.senseId],cards:[c.senseId],practice}],cards:[c]}
const deep=process.argv.includes('--decode')
try{
 writeFileSync(join(root,c.image),image)
 writeFileSync(join(root,c.audio),audio)
 const check=()=>audit(data,{root,deep})
 assert.deepEqual(check(),{errors:[],warnings:[]})
 Object.assign(c,{h:'妈咪',traditional:'媽咪',mnemonic:'TODO',pos:'Động từ'})
 for(const [t] of Object.values(practice))t.text=t.text.replace('好人','妈咪')
 practice.hard[0].structure='AFFIRMATIVE!'
 practice.hard[0].roles=[]
 practice.medium[0].keys=[]
 practice.hard[0].keys=[]
 c.compoundExplanation=''
 writeFileSync(join(root,c.image),audio)
 writeFileSync(join(root,c.audio),image)
 const {errors,warnings}=check()
 for(const msg of ['compound explanation','two sense-linked','decomposition','liushu','origin evidence','mnemonic','invalid png','invalid wav','repeated structure'])assert(errors.some(x=>x.includes(msg)),msg)
 for(const msg of ['Động từ','syntax roles'])assert(warnings.some(x=>x.includes(msg)),msg)
 if(deep){
  audio.fill(0,44)
  writeFileSync(join(root,c.audio),audio)
  writeFileSync(join(root,c.image),image.subarray(0,30))
  const broken=check().errors
  assert(broken.some(x=>x.includes('silent audio')))
  assert(broken.some(x=>x.includes('cannot decode image')))
 }
 console.log('Course quality OK, decode='+deep)
}finally{rmSync(root,{recursive:true,force:true})}
