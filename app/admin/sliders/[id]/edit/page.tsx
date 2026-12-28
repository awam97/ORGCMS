import SliderEditForm from '@/components/SliderEditForm';
export default async function EditSlider({params}:{params:Promise<{id:string}>}){const {id}=await params;return <section><h1>تعديل الشريحة</h1><SliderEditForm id={id}/></section>}
