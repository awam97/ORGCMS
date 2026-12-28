import EditContentForm from '@/components/EditContentForm';
export default async function EditNews({params}:{params:Promise<{id:string}>}){const {id}=await params;return <><h1>تعديل الخبر</h1><EditContentForm kind="news" id={id}/></>}
