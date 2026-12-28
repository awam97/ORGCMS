import CityEditForm from '@/components/CityEditForm';
export default async function EditCity({params}:{params:Promise<{id:string}>}){const {id}=await params;return <><h1>تعديل المدينة</h1><CityEditForm id={id}/></>}
