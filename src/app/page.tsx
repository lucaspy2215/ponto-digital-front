import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";

// A raiz não tem tela própria: o acesso começa pelo login.
export default function RootPage() {
  redirect(ROUTES.login);
}
