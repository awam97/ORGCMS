'use client';
import {useState} from 'react';
export default function NewProject(){const [date,setDate]=useState('');return <><h1>إضافة مشروع</h1><form className="form" onSubmit={e=>{e.preventDefault();alert('تم حفظ المشروع بنجاح')}}><label>عنوان المشروع<input required placeholder="أدخل عنوان المشروع"/></label><label>الوصف<textarea rows={6}/></label><label>تاريخ البداية<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>الحالة<select><option>قيد التنفيذ</option><option>مكتمل</option></select></label><button type="submit">حفظ المشروع</button></form></>}
