'use client';
export default function Login(){return <section className="section narrow"><form className="form" onSubmit={e=>{e.preventDefault();location.href='/admin'}}><h1>تسجيل الدخول</h1><label>البريد الإلكتروني<input type="email" required/></label><label>كلمة المرور<input type="password" required/></label><button>دخول</button></form></section>}
