import TeamEditForm from '@/components/TeamEditForm';
export default async function EditTeam({params}:{params:Promise<{id:string}>}){const {id}=await params;return <><h1>تعديل عضو الفريق</h1><TeamEditForm id={id}/></>}
