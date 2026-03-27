"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Permission, Role } from "@/types/models";

type RbacRole = Role & { permissions?: { permission: Permission }[] };

type Me = { permissions: string[] };

function sortedIds(ids: string[]) {
  return [...ids].sort();
}

function samePermissionSet(a: string[], b: string[]) {
  const sa = sortedIds(a);
  const sb = sortedIds(b);
  if (sa.length !== sb.length) return false;
  return sa.every((v, i) => v === sb[i]);
}

function matrixFromRoles(roles: RbacRole[]): Record<string, string[]> {
  const m: Record<string, string[]> = {};
  for (const r of roles) {
    m[r.id] = (r.permissions ?? []).map((x) => x.permission.id);
  }
  return m;
}

export default function PermissoesPage() {
  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [matrix, setMatrix] = useState<Record<string, string[]>>({});
  const baseline = useRef<Record<string, string[]>>({});
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const canEdit = Boolean(me?.permissions.includes("users.write"));

  const load = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    try {
      const [r, p, u] = await Promise.all([
        apiFetch<RbacRole[]>("/rbac/roles"),
        apiFetch<Permission[]>("/rbac/permissions"),
        apiFetch<Me>("/rbac/me"),
      ]);
      setRoles(r);
      setPermissions(p);
      setMe(u);
      const m = matrixFromRoles(r);
      setMatrix(m);
      baseline.current = JSON.parse(JSON.stringify(m)) as Record<string, string[]>;
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao carregar dados.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = useMemo(() => {
    return roles.some((role) => {
      const cur = matrix[role.id] ?? [];
      const base = baseline.current[role.id] ?? [];
      return !samePermissionSet(cur, base);
    });
  }, [roles, matrix]);

  function toggleCell(roleId: string, permissionId: string) {
    if (!canEdit) return;
    setMatrix((prev) => {
      const list = [...(prev[roleId] ?? [])];
      const i = list.indexOf(permissionId);
      if (i >= 0) list.splice(i, 1);
      else list.push(permissionId);
      return { ...prev, [roleId]: list };
    });
  }

  async function save() {
    if (!canEdit || !dirty) return;
    setSaving(true);
    setMsg(null);
    try {
      const tasks: Promise<unknown>[] = [];
      for (const role of roles) {
        const cur = matrix[role.id] ?? [];
        const base = baseline.current[role.id] ?? [];
        if (!samePermissionSet(cur, base)) {
          tasks.push(
            apiFetch(`/rbac/roles/${role.id}/permissions`, {
              method: "PATCH",
              body: JSON.stringify({ permissionIds: cur }),
            }),
          );
        }
      }
      await Promise.all(tasks);
      setMsg("Permissões atualizadas.");
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  function discard() {
    setMatrix(JSON.parse(JSON.stringify(baseline.current)) as Record<string, string[]>);
    setMsg(null);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Permissões por perfil</h1>
        <p className="text-sm text-slate-500">
          Defina quais permissões cada perfil possui. Alterações afetam todos os usuários com aquele perfil.
        </p>
      </div>

      {msg && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{msg}</p>}

      {!canEdit && me && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Você pode visualizar a matriz, mas não possui permissão para alterar perfis (ex.:{" "}
          <code className="rounded bg-amber-100 px-1">users.write</code>).
        </p>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {loading ? (
          <p className="text-sm text-slate-500">Carregando…</p>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={save}
                disabled={!canEdit || !dirty || saving}
                className="rounded-lg bg-sky-900 px-4 py-2 text-sm text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Salvando…" : "Salvar alterações"}
              </button>
              <button
                type="button"
                onClick={discard}
                disabled={!dirty || saving}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Descartar
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="sticky left-0 z-10 bg-white py-2 pr-4 font-medium text-slate-700">
                      Permissão
                    </th>
                    {roles.map((r) => (
                      <th
                        key={r.id}
                        className="min-w-[140px] px-2 py-2 text-center font-medium text-slate-700"
                        title={r.description ?? undefined}
                      >
                        <div>{r.name}</div>
                        {r.isSystem && (
                          <span className="mt-0.5 block text-[10px] font-normal uppercase text-slate-400">
                            sistema
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {permissions.map((perm) => (
                    <tr key={perm.id} className="border-b border-slate-100">
                      <td className="sticky left-0 z-10 bg-white py-2 pr-4 align-top">
                        <code className="text-xs text-sky-900">{perm.code}</code>
                        {perm.description && (
                          <p className="mt-0.5 max-w-xs text-xs text-slate-500">{perm.description}</p>
                        )}
                      </td>
                      {roles.map((r) => {
                        const checked = (matrix[r.id] ?? []).includes(perm.id);
                        return (
                          <td key={r.id} className="px-2 py-2 text-center">
                            <input
                              type="checkbox"
                              className="h-4 w-4 accent-sky-900"
                              checked={checked}
                              disabled={!canEdit}
                              onChange={() => toggleCell(r.id, perm.id)}
                              aria-label={`${perm.code} — ${r.name}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
