// Fresh-account entry only. The Worker validates and atomically creates the save.
'use strict';
const file=document.getElementById('portable-file'),button=document.getElementById('portable-submit'),status=document.getElementById('portable-status');
let busy=false;
button.onclick=async()=>{
 if(busy)return;
 const selected=file.files?.[0];
 if(!selected){status.textContent='Chọn file tiến trình trước.';return;}
 if(selected.size>12000000){status.textContent='File vượt quá giới hạn 12 MB.';return;}
 if(!confirm('Nhập file tiến trình vào tài khoản Google đang đăng nhập?'))return;
 busy=true;button.disabled=true;file.disabled=true;status.textContent='Đang nhập tiến trình…';
 try{
  const response=await fetch('/api/progress/import',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:await selected.text(),cache:'no-store'});
  if(response.status===201){status.textContent='Đã lưu tiến trình. Đang mở Hẻm Hanzi…';location.replace('/#learn');location.reload();return;}
  if(response.status===409){status.textContent='Tài khoản đã có tiến trình hoặc vừa thay đổi. Mở lại trang để kiểm tra; không ghi đè.';return;}
  status.textContent=response.status===400?'File tiến trình không hợp lệ.':response.status===401?'Phiên Google hết hạn. Đăng nhập lại.':response.status===413?'File vượt quá dung lượng lưu trữ.':'Chưa nhập được. Mở lại trang để kiểm tra trước khi thử lại.';
 }catch{status.textContent='Chưa xác nhận được kết quả. Mở lại trang để kiểm tra trước khi thử lại.';}
 finally{busy=false;button.disabled=false;file.disabled=false;}
};
