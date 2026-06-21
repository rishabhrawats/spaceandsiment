import AdminLayout from "../components/admin/AdminLayout";
import ResourceManager from "../components/admin/ResourceManager";

export default function AdminResourcePage({ type }) {
  return <AdminLayout><ResourceManager type={type} /></AdminLayout>;
}