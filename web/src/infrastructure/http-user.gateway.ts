import type { NewUser, UserGateway, UserPatch } from "../application/ports/user.gateway";
import type { User } from "../domain/user";
import type { HttpClient } from "./http-client";

const toUser = ({ id, name, email, role, active, permissions, customPermissions }: User): User => ({
  id, name, email, role, active, permissions, customPermissions
});

export class HttpUserGateway implements UserGateway {
  constructor(private http: HttpClient) {}

  async list(): Promise<User[]> {
    return (await this.http.get<User[]>("/users")).data.map(toUser);
  }

  async create(input: NewUser): Promise<User> {
    return toUser((await this.http.post<User>("/users", input)).data);
  }

  async update(id: string, patch: UserPatch): Promise<User> {
    return toUser((await this.http.patch<User>(`/users/${id}`, patch)).data);
  }

  async remove(id: string): Promise<void> {
    await this.http.delete(`/users/${id}`);
  }
}
