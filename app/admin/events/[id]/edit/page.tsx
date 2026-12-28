import EditContentForm from '@/components/EditContentForm';
export default async function EditEvent({params}:{params:Promise<{id:string}>}){const {id}=await params;return <><h1>تعديل الفعالية</h1><EditContentForm kind="events" id={id}/></>}
