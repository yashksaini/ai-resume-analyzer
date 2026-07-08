import UploadResume from "../../components/ui/resume/UploadResume";

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Resume Dashboard</h1>

      <UploadResume />
    </div>
  );
}
