import SponsorEditForm from '@/components/SponsorEditForm';
export default async function EditSponsor({params}:{params:Promise<{id:string}>}){const {id}=await params;return <><h1>تعديل الراعي</h1><SponsorEditForm id={id}/></>}
