import ProjectEditForm from '@/components/ProjectEditForm';
export default async function EditProject({params}:{params:Promise<{id:string}>}){const {id}=await params;return <><h1>تعديل المشروع</h1><ProjectEditForm id={id}/></>}
