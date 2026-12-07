"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  KeyRound,
  Link2,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { SubjectIcon } from "@/components/subject-icon";
import { useApp } from "@/lib/app-context";
import { DEMO_CLASSES, SUBJECTS, VALID_CLASS_CODES } from "@/lib/data";

const SUBJECT_BY_NAME = (name: string) => SUBJECTS.find((subject) => subject.name === name);

export default function ClassesPage() {
  const { joinedSubjects, joinSubject, parentCode, regenerateParentCode, notify } = useApp();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const joinedClasses = joinedSubjects
    .map((name) => {
      const subject = SUBJECT_BY_NAME(name);
      if (!subject) return null;
      const demo = DEMO_CLASSES.find((item) => item.subject === name);
      return {
        subject,
        code: demo?.code ?? `${subject.slug.slice(0, 3).toUpperCase()}11-RAKA`,
        teacher: demo?.teacher ?? "Guru mapel",
        members: demo?.members ?? 28,
      };
    })
    .filter(Boolean) as Array<{ subject: (typeof SUBJECTS)[number]; code: string; teacher: string; members: number }>;

  const available = DEMO_CLASSES.filter((item) => !joinedSubjects.includes(item.subject));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      setError("Masukkan kode kelas terlebih dahulu.");
      return;
    }
    const demo = DEMO_CLASSES.find((item) => item.code === normalized);
    const valid = VALID_CLASS_CODES[normalized];
    const subjectName = demo?.subject ?? valid?.subject;
    if (!subjectName) {
      setError("Kode kelas tidak ditemukan. Periksa kembali atau minta kode baru ke guru.");
      return;
    }
    if (joinedSubjects.includes(subjectName)) {
      setError(`Mapel ${subjectName} sudah terdaftar di semester ini. Satu mapel hanya boleh satu kelas.`);
      return;
    }
    joinSubject(subjectName);
    setSuccess(`Berhasil bergabung ke kelas ${subjectName}.`);
    setCode("");
    notify(`Kamu bergabung ke kelas ${subjectName}.`, "success");
  };

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(`${label} disalin ke clipboard.`, "success");
    } catch {
      notify("Clipboard tidak tersedia di browser ini.", "warning");
    }
  };

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-[30px] border border-line bg-surface p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg">
            <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
              <UsersRound className="h-3.5 w-3.5" /> Kelas & kode
            </span>
            <h2 className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
              Belajar bareng, tetap terkendali.
            </h2>
            <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-muted">
              Masukkan kode dari guru untuk masuk kelas. Progresmu jadi terlihat guru, dan nilai bisa dihitung dari
              latihan, kuis, serta ujian.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 lg:w-[340px]">
            {[
              { icon: GraduationCap, label: "Kelas aktif", value: `${joinedClasses.length}` },
              { icon: UsersRound, label: "Teman", value: `${joinedClasses.reduce((sum, item) => sum + item.members, 0)}` },
              { icon: ShieldCheck, label: "Privasi", value: "Terjaga" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-line bg-surface-2/60 p-3">
                <stat.icon className="h-4 w-4 text-brand" />
                <p className="mt-2 text-lg font-extrabold leading-none text-ink">{stat.value}</p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <section className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <p className="label">Gabung kelas</p>
                <h3 className="font-display text-lg font-extrabold leading-tight text-ink">Punya kode dari guru?</h3>
              </div>
            </div>
            <form onSubmit={submit} className="mt-3">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.toUpperCase());
                    setError("");
                    setSuccess("");
                  }}
                  placeholder="Contoh: ENG11-XYZ"
                  className="w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-extrabold uppercase tracking-wider text-ink outline-none transition placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/50 focus:border-brand focus:ring-4 focus:ring-brand/10"
                  aria-label="Kode kelas"
                  aria-describedby="join-help"
                />
                <button type="submit" className="btn-primary shrink-0 px-5 py-3 text-xs">
                  <UserPlus className="h-4 w-4" /> Bergabung
                </button>
              </div>
              <p id="join-help" className="mt-1.5 text-[10px] font-semibold text-muted">
                Kode tidak kedaluwarsa sampai guru membuat kode baru. Coba demo: <span className="font-extrabold text-ink">ENG11-XYZ</span>
              </p>
              {error && (
                <div className="animate-pop mt-2 flex items-start gap-2 rounded-xl border border-coral/30 bg-coral/[0.06] px-3 py-2">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                  <p className="text-[10px] font-bold leading-relaxed text-coral">{error}</p>
                </div>
              )}
              {success && (
                <div className="animate-pop mt-2 flex items-start gap-2 rounded-xl border border-mint/40 bg-mint/[0.07] px-3 py-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1d7a58] dark:text-mint" />
                  <p className="text-[10px] font-bold leading-relaxed text-[#1d7a58] dark:text-mint">{success}</p>
                </div>
              )}
            </form>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Kelas yang diikuti</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Ruang belajarmu</h3>
              </div>
              <span className="chip bg-surface-2 text-muted">{joinedClasses.length} kelas</span>
            </div>
            <div className="mt-3 space-y-2">
              {joinedClasses.map((item) => (
                <div key={item.subject.slug} className="rounded-2xl border border-line bg-surface p-3.5">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        background: `color-mix(in srgb, ${item.subject.color} 14%, transparent)`,
                        color: item.subject.color,
                      }}
                    >
                      <SubjectIcon name={item.subject.icon} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-xs font-extrabold text-ink">{item.subject.name}</p>
                        <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">Aktif</span>
                      </div>
                      <p className="mt-0.5 text-[10px] font-semibold text-muted">
                        {item.teacher} · SMA 11 · {item.members} siswa
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => copy(item.code, "Kode kelas")}
                          className="flex items-center gap-1.5 rounded-lg bg-surface-2 px-2.5 py-1.5 text-[10px] font-extrabold text-ink transition hover:bg-brand-soft dark:hover:bg-brand/15"
                        >
                          <KeyRound className="h-3 w-3 text-muted" /> {item.code}
                          <Copy className="h-3 w-3 text-muted" />
                        </button>
                        <Link
                          href={`/subjects/${item.subject.slug}`}
                          className="flex items-center gap-1 text-[10px] font-extrabold text-brand hover:underline"
                        >
                          Buka mapel <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                    <div className="hidden shrink-0 flex-col items-end sm:flex">
                      <span className="text-[9px] font-bold uppercase tracking-wide text-muted">Progres</span>
                      <span className="font-display text-lg font-extrabold text-ink">{item.subject.progress}%</span>
                    </div>
                  </div>
                </div>
              ))}
              {joinedClasses.length === 0 && (
                <p className="rounded-2xl bg-surface-2 px-4 py-6 text-center text-[11px] font-semibold text-muted">
                  Belum ada kelas. Kamu tetap bisa belajar mandiri tanpa kelas.
                </p>
              )}
            </div>
          </section>

          {available.length > 0 && (
            <section className="panel p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="label">Tersedia</p>
                  <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Kelas dari guru</h3>
                </div>
                <span className="chip bg-surface-2 text-muted">{available.length} kelas</span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {available.map((item) => {
                  const subject = SUBJECT_BY_NAME(item.subject);
                  if (!subject) return null;
                  return (
                    <div key={item.id} className="rounded-2xl border border-dashed border-line bg-surface-2/40 p-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-lg"
                          style={{
                            background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                            color: subject.color,
                          }}
                        >
                          <SubjectIcon name={subject.icon} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-extrabold text-ink">{item.subject}</p>
                          <p className="text-[9px] font-semibold text-muted">{item.teacher} · {item.members} siswa</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            setCode(item.code);
                            setError("");
                            setSuccess("");
                            notify("Kode kelas dimasukkan. Tekan Bergabung untuk konfirmasi.", "info");
                          }}
                          className="flex items-center gap-1 rounded-lg bg-surface px-2 py-1.5 text-[9px] font-extrabold text-muted ring-1 ring-line hover:text-ink"
                        >
                          <KeyRound className="h-2.5 w-2.5" /> {item.code}
                        </button>
                        <span className="text-[9px] font-bold text-muted">Minta kode ke guru</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-3">
          <section className="panel relative overflow-hidden p-4 sm:p-5">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-mint/15 blur-2xl" />
            <div className="relative flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/15 text-[#1d7a58] dark:text-mint">
                <Link2 className="h-4 w-4" />
              </span>
              <div>
                <p className="label">Untuk orang tua</p>
                <h3 className="font-display text-base font-extrabold leading-tight text-ink">Kode tautan orang tua</h3>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] font-semibold leading-relaxed text-muted">
              Bagikan kode ini ke ayah/ibu sekali saja. Setelah tertaut, mereka bisa melihat progres dan nilai per
              mapel di dashboard orang tua.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-dashed border-brand/30 bg-brand-soft/40 px-4 py-3 dark:bg-brand/10">
              <KeyRound className="h-4 w-4 text-brand" />
              <span className="flex-1 font-display text-lg font-extrabold tracking-wider text-ink">{parentCode}</span>
              <button
                onClick={() => copy(parentCode, "Kode tautan orang tua")}
                className="rounded-lg bg-surface p-1.5 text-muted ring-1 ring-line hover:text-ink"
                aria-label="Salin kode tautan orang tua"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[9px] font-semibold text-muted">Berlaku sampai kamu membuat kode baru.</p>
              <button
                onClick={regenerateParentCode}
                className="flex items-center gap-1 text-[9px] font-extrabold text-brand hover:underline"
              >
                <RefreshCw className="h-2.5 w-2.5" /> Buat baru
              </button>
            </div>
            <p className="mt-3 rounded-xl bg-surface-2 px-3 py-2 text-[9.5px] font-semibold leading-relaxed text-muted">
              Berikan kode ini saat orang tua membuka halaman masuk dan memilih peran orang tua.
            </p>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <p className="text-[11px] font-extrabold text-ink">Aturan kode kelas</p>
            </div>
            <ul className="mt-2 space-y-2">
              {[
                "Satu mapel hanya boleh satu kelas dalam semester yang sama.",
                "Kode tidak kedaluwarsa; guru bisa membuat kode baru jika bocor.",
                "Siswa yang sudah bergabung tetap di kelas meski kode diganti.",
                "Guru dapat mengeluarkan siswa; kamu juga bisa keluar dari kelas.",
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#1d7a58] dark:text-mint" strokeWidth={3} />
                  <span className="text-[10px] font-semibold leading-relaxed text-muted">{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel flex items-start gap-2.5 p-4">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
            <div>
              <p className="text-[10.5px] font-extrabold text-ink">Privasi dijaga</p>
              <p className="mt-0.5 text-[9.5px] font-semibold leading-relaxed text-muted">
                Guru hanya melihat siswa di kelasnya. Preferensi tampilanmu tidak ditampilkan ke guru atau orang tua.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
