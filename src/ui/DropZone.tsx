/** Takes export files by drag and drop or the file picker. */
export function DropZone({ busy, onFiles }: { busy: boolean; onFiles: (files: File[]) => void }) {
  const pick = (files: FileList | null) => {
    if (files?.length) onFiles([...files])
  }
  return (
    <label
      className="drop"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        pick(e.dataTransfer.files)
      }}
    >
      {busy ? 'Reading…' : 'Drop export ZIPs here, or click to choose'}
      <input type="file" multiple accept=".zip,.csv,.json" onChange={(e) => pick(e.target.files)} />
    </label>
  )
}
