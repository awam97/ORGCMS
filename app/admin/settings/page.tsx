'use client';
import {useState} from 'react';
export default function Settings(){const [name,setName]=useState('Voluntary Work Youth Org.');return <><h1>إعدادات الموقع</h1><form className="form" onSubmit={e=>{e.preventDefault();alert('تم حفظ الإعدادات بنجاح')}}><label>اسم المنظمة<input value={name} onChange={e=>setName(e.target.value)}/></label><label>اللغة الافتراضية<select><option>العربية</option><option>English</option></select></label><label>الوصف<textarea rows={5} placeholder="وصف المنظمة"/></label><button>حفظ الإعدادات</button></form></>}
