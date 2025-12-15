import DownloadButton from "../DownloadButton";

export default function DownloadButtonExample() {
  return (
    <div className="space-y-4">
      <DownloadButton cardCount={15} onClick={() => console.log("Download clicked")} />
      <DownloadButton cardCount={0} onClick={() => {}} />
      <DownloadButton cardCount={5} isLoading onClick={() => {}} />
    </div>
  );
}
