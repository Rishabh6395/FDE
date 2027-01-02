import FileUploadComponent from "./components/file-upload"

export default function Home(){
    return (
      <div className="min-h-screen border-red-600 w-screen flex">
        <div className="w-2xl  p-4 justify-center items-center">
            <FileUploadComponent/>
        </div>
        <div className="w-[50vw] min-h-screen border-l-2">2</div>
      </div>
    )
}