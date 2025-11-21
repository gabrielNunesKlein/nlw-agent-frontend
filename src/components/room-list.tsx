import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { Badge } from "../components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card"
import { useRooms } from "../http/use-rooms"
import { dayjs } from "../lib/dayjs"

export default function RoomList() {
  const { data, isLoading } = useRooms()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Salas recentes</CardTitle>
        <CardDescription>
          Acesso rapido às salas que você criou ou participou recentemente.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {isLoading && (
          <p className="text-muted-foreground text-sm">Carregando Salas...</p>
        )}
        {data?.map((room) => (
          <Link
            className="rouded-lg flex items-center justify-between border p-3 hover:bg-accent/50"
            key={room.id}
            to={`room/${room.id}`}
          >
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="font-medium">{room.name}</h3>

              <div className="flex items-center gap-2">
                <Badge className="text-xs" variant={"secondary"}>
                  {dayjs(room.createdAt).toNow()}
                </Badge>
                <Badge className="text-xs" variant={"secondary"}>
                  {room.questionCount}{" "}
                  {room.questionCount === 1 ? "pergunta" : "perguntas"}
                </Badge>
              </div>
            </div>

            <span className="flex items-center gap-1 text-sm">
              Entrar
              <ArrowRight className="size-3" />
            </span>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
