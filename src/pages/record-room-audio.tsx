import { useRef, useState } from "react"
import { Navigate, useParams } from "react-router-dom"
import { Button } from "../components/ui/button"

const isRecordingSupported =
  !!navigator.mediaDevices &&
  typeof navigator.mediaDevices.getUserMedia === "function" &&
  typeof window.MediaRecorder === "function"

type RoomParams = {
  roomId: string
}

export default function RecordRoomAudio() {
  const params = useParams<RoomParams>()

  const [isRecording, setIsRecording] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)

  const intervalRef = useRef<NodeJS.Timeout>(null)

  function stopRecording() {
    setIsRecording(false)

    if (recorder.current && recorder.current.state !== "inactive") {
      recorder.current.stop()
    }

    if(intervalRef.current){
      clearInterval(intervalRef.current)
    }
  }

  async function uploadAudio(audio: Blob) {
    const formData = new FormData()

    formData.append("file", audio, "audio.webm")

    const response = await fetch(
      `http://localhost:3333/rooms/${params.roomId}/audio`,
      {
        method: "POST",
        body: formData,
      }
    )

    const result = await response.json()
    console.log(result)
  }

  function createRecording(audio: MediaStream){
    recorder.current = new MediaRecorder(audio, {
      mimeType: "audio/webm",
      audioBitsPerSecond: 64_000,
    })

    recorder.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        console.log(event.data)
        uploadAudio(event.data)
      }
    }

    recorder.current.onstart = () => {
      console.log("Gravação iniciada")
    }
    recorder.current.onstop = () => {
      console.log("Gravação parada/encerrada")
      setIsRecording(false)
    }

    recorder.current.start()
  }

  async function startRecording() {
    if (!isRecordingSupported) {
      // biome-ignore lint/suspicious/noAlert: <explanation>
      alert("Gravação de áudio não suportada neste navegador.")
      return
    }

    setIsRecording(true)

    const audio = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 44_100,
      },
    })

    createRecording(audio)

    intervalRef.current = setInterval(() => {
      recorder.current?.stop()

      createRecording(audio)
    }, 5000)
  }

  if (!params.roomId) {
    return <Navigate replace to="/" />
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3">
      {isRecording ? (
        <Button onClick={stopRecording} variant="destructive">
          Parar Gravação
        </Button>
      ) : (
        <Button onClick={startRecording}>Gravar Áudio</Button>
      )}
      {isRecording ? <p>Gravando...</p> : <p>Pausado</p>}
    </div>
  )
}
