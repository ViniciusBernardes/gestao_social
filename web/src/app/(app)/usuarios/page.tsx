"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Permission, Role, User } from "@/types/models";
import { Field, Input } from "@/components/ui/FormControls";

type RbacRole = Role & { permissions?: { permission: Permission }[] };

export default function UsuariosSegurancaPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    accessExpiresAt: "",
    mustResetPassword: false,
    roleIds: [] as string[],
  });

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) ?? null,
    [users, selectedUserId],
  );

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    accessExpiresAt: "",
    mustResetPassword: false,
    roleIds: [] as string[],
    newPassword: "",
  });

  async function load() {
    setLoading(true);
    setMsg(null);
    try {
      const [u, r] = await Promise.all([
        apiFetch<User[]>("/usuarios"),
        apiFetch<RbacRole[]>("/rbac/roles"),
      ]);
      setUsers(u);
      setRoles(r);
      if (!selectedUserId && u.length) setSelectedUserId(u[0].id);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao carregar usuários.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- carga inicial
  }, []);

  useEffect(() => {
    if (!selectedUser) return;
    setEditForm({
      name: selectedUser.name,
      email: selectedUser.email,
      accessExpiresAt: selectedUser.accessExpiresAt
        ? new Date(selectedUser.accessExpiresAt).toISOString().slice(0, 16)
        : "",
      mustResetPassword: Boolean(selectedUser.mustResetPassword),
      roleIds: selectedUser.roles.map((r) => r.role.id),
      newPassword: "",
    });
  }, [selectedUser]);

  function toggleRole(list: string[], roleId: string) {
    return list.includes(roleId) ? list.filter((x) => x !== roleId) : [...list, roleId];
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/usuarios", {
        method: "POST",
        body: JSON.stringify({
          ...createForm,
          accessExpiresAt: createForm.accessExpiresAt
            ? new Date(createForm.accessExpiresAt).toISOString()
            : undefined,
        }),
      });
      setCreateForm({
        name: "",
        email: "",
        password: "",
        accessExpiresAt: "",
        mustResetPassword: false,
        roleIds: [],
      });
      setMsg("Usuário criado com sucesso.");
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao criar usuário.");
    }
  }

  async function saveUser(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;
    setMsg(null);
    try {
      await apiFetch(`/usuarios/${selectedUser.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name,
          email: editForm.email,
          roleIds: editForm.roleIds,
          mustResetPassword: editForm.mustResetPassword,
          accessExpiresAt: editForm.accessExpiresAt
            ? new Date(editForm.accessExpiresAt).toISOString()
            : null,
        }),
      });
      if (editForm.newPassword.trim()) {
        await apiFetch(`/usuarios/${selectedUser.id}/password`, {
          method: "PATCH",
          body: JSON.stringify({
            password: editForm.newPassword,
            mustResetPassword: true,
          }),
        });
      }
      setMsg("Usuário atualizado com sucesso.");
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao atualizar usuário.");
    }
  }

  async function toggleActive(user: User) {
    setMsg(null);
    try {
      await apiFetch(`/usuarios/${user.id}/ativo`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      setMsg(user.isActive ? "Usuário inativado." : "Usuário reativado.");
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao alterar status.");
    }
  }

  async function issueRecoveryToken() {
    if (!selectedUser) return;
    setMsg(null);
    try {
      const res = await apiFetch<{ token: string; expiresAt: string }>(
        `/usuarios/${selectedUser.id}/recovery-token`,
        { method: "POST" },
      );
      setMsg(`Token de recuperação: ${res.token} (expira em ${new Date(res.expiresAt).toLocaleString("pt-BR")})`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao gerar token.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Usuários e Segurança</h1>
        <p className="text-sm text-slate-500">
          Cadastro de usuários, perfis/permissões, expiração de acesso e recuperação de senha.
        </p>
      </div>

      {msg && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{msg}</p>}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Cadastrar usuário</h2>
        <form onSubmit={createUser} className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Nome *">
            <Input
              required
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            />
          </Field>
          <Field label="E-mail *">
            <Input
              type="email"
              required
              value={createForm.email}
              onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
            />
          </Field>
          <Field label="Senha inicial *">
            <Input
              type="password"
              required
              value={createForm.password}
              onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
            />
          </Field>
          <Field label="Expira em (opcional)">
            <Input
              type="datetime-local"
              value={createForm.accessExpiresAt}
              onChange={(e) => setCreateForm({ ...createForm, accessExpiresAt: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2">
            <p className="text-sm font-medium text-slate-700">Perfis</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {roles.map((r) => (
                <label key={r.id} className="flex items-center gap-2 rounded border border-slate-200 p-2 text-sm">
                  <input
                    type="checkbox"
                    checked={createForm.roleIds.includes(r.id)}
                    onChange={() =>
                      setCreateForm({
                        ...createForm,
                        roleIds: toggleRole(createForm.roleIds, r.id),
                      })
                    }
                  />
                  {r.name}
                </label>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
            <input
              type="checkbox"
              checked={createForm.mustResetPassword}
              onChange={(e) => setCreateForm({ ...createForm, mustResetPassword: e.target.checked })}
            />
            Exigir troca de senha no próximo login
          </label>
          <div className="md:col-span-2">
            <button className="rounded-lg bg-sky-900 px-4 py-2 text-sm text-white hover:bg-sky-800" type="submit">
              Criar usuário
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Usuários cadastrados</h2>
        {loading ? (
          <p className="mt-3 text-sm text-slate-500">Carregando…</p>
        ) : (
          <div className="mt-4 grid gap-6 lg:grid-cols-[340px_1fr]">
            <div className="max-h-[520px] overflow-auto rounded border border-slate-200">
              {users.map((u) => (
                <button
                  type="button"
                  key={u.id}
                  onClick={() => setSelectedUserId(u.id)}
                  className={`block w-full border-b border-slate-100 px-3 py-2 text-left text-sm ${
                    selectedUserId === u.id ? "bg-sky-50" : "hover:bg-slate-50"
                  }`}
                >
                  <p className="font-medium text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                  <p className="mt-1 text-xs">
                    {u.isActive ? "Ativo" : "Inativo"} ·{" "}
                    {u.accessExpiresAt
                      ? `expira em ${new Date(u.accessExpiresAt).toLocaleDateString("pt-BR")}`
                      : "sem expiração"}
                  </p>
                </button>
              ))}
            </div>
            {selectedUser ? (
              <form onSubmit={saveUser} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Nome">
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    />
                  </Field>
                  <Field label="E-mail">
                    <Input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    />
                  </Field>
                  <Field label="Expira em">
                    <Input
                      type="datetime-local"
                      value={editForm.accessExpiresAt}
                      onChange={(e) => setEditForm({ ...editForm, accessExpiresAt: e.target.value })}
                    />
                  </Field>
                  <Field label="Nova senha (opcional)">
                    <Input
                      type="password"
                      value={editForm.newPassword}
                      onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                    />
                  </Field>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">Perfis</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {roles.map((r) => (
                      <label key={r.id} className="flex items-center gap-2 rounded border border-slate-200 p-2 text-sm">
                        <input
                          type="checkbox"
                          checked={editForm.roleIds.includes(r.id)}
                          onChange={() =>
                            setEditForm({
                              ...editForm,
                              roleIds: toggleRole(editForm.roleIds, r.id),
                            })
                          }
                        />
                        {r.name}
                      </label>
                    ))}
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={editForm.mustResetPassword}
                    onChange={(e) => setEditForm({ ...editForm, mustResetPassword: e.target.checked })}
                  />
                  Exigir troca de senha no próximo login
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className="rounded-lg bg-sky-900 px-4 py-2 text-sm text-white hover:bg-sky-800">
                    Salvar alterações
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(selectedUser)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
                  >
                    {selectedUser.isActive ? "Inativar" : "Reativar"}
                  </button>
                  <button
                    type="button"
                    onClick={issueRecoveryToken}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
                  >
                    Gerar token de recuperação
                  </button>
                </div>
                <details className="rounded border border-slate-200 p-3">
                  <summary className="cursor-pointer text-sm font-medium text-slate-700">
                    Permissões efetivas dos perfis selecionados
                  </summary>
                  <ul className="mt-2 list-disc pl-5 text-xs text-slate-600">
                    {[...new Set(
                      roles
                        .filter((r) => editForm.roleIds.includes(r.id))
                        .flatMap((r) => (r.permissions ?? []).map((p) => p.permission.code)),
                    )].map((code) => (
                      <li key={code}>{code}</li>
                    ))}
                  </ul>
                </details>
              </form>
            ) : (
              <p className="text-sm text-slate-500">Selecione um usuário.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
