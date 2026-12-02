const V={
 rules:{req:v=>v.trim()!==''||'This field is required.',mobile:v=>/^[6-9]\d{9}$/.test(v)||'Enter a valid 10-digit mobile number.',pin:v=>/^\d{6}$/.test(v)||'Enter a valid 6-digit pincode.',email:v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)||'Enter a valid email.',date:v=>(v&&new Date(v)>=new Date(new Date().toDateString()))||'Choose today or a future date.'},
 check(form){let ok=true;form.querySelectorAll('[data-v]').forEach(el=>{let msg=true;for(const r of el.dataset.v.split(' ')){msg=V.rules[r](el.value);if(msg!==true)break}
  const e=el.parentElement.querySelector('.err');el.classList.toggle('bad',msg!==true);el.setAttribute('aria-invalid',msg!==true);if(e)e.textContent=msg===true?'':msg;if(msg!==true)ok=false});return ok}
};
