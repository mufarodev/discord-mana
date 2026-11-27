import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { BaseModal, Button, ButtonGroup, ChevronSmallRightIcon, CloseButton, Heading, Stack, Text, TextInput } from "@mana/react";

type Method = "webauthn" | "totp" | "sms" | "backup" | "password";
const LABELS: Record<Method, string> = {
  webauthn: "Use a passkey or security key",
  totp: "Use your authenticator app",
  sms: "Use a code sent to your phone",
  password: "Use your password",
  backup: "Use a backup code",
};
type Finish = (r: { mfaType: Method; data: string }) => Promise<void>;
type Slide = "select" | Method | "backup_ack";

const Body = ({ children }: { children: ReactNode }) => <div className="cv-mfa-body">{children}</div>;
const ErrorText = ({ error }: { error: string | null }) => (error ? <Text className="cv-mfa-error" variant="body-sm/normal" color="text-feedback-critical">{error}</Text> : null);

function Header({ subtitle, onClose }: { subtitle?: string; onClose: () => void }) {
  return (
    <div className="cv-mfa-header">
      <Stack direction="vertical" align="start" gap={8}>
        <Heading variant="heading-xl/semibold" color="text-strong">Multi-Factor Authentication</Heading>
        {subtitle && <Heading variant="heading-lg/semibold">{subtitle}</Heading>}
      </Stack>
      <div className="cv-mfa-close"><CloseButton onClick={onClose} /></div>
    </div>
  );
}

function Footer({ methods, setSlide, trailing, showConfirm, disabled, submitting }: { methods: Method[]; setSlide: (s: Slide) => void; trailing?: ReactNode; showConfirm?: boolean; disabled?: boolean; submitting?: boolean }) {
  const multi = methods.length > 1;
  if (!trailing && !multi && !showConfirm) return null;
  return (
    <div className="cv-mfa-footer">
      <ButtonGroup fullWidth>
        {multi && <Button variant="secondary" text="Verify with something else" onClick={() => setSlide("select")} />}
        {showConfirm && <Button type="submit" variant="primary" text="Confirm" disabled={disabled} loading={submitting} />}
        {trailing}
      </ButtonGroup>
    </div>
  );
}

interface SlideProps { methods: Method[]; finish: Finish; setSlide: (s: Slide) => void; onClose: () => void }

function CodeSlide({ type, label, placeholder, maxLength, minLength, password, subtitle, extra, ...p }: SlideProps & { type: Method; label: string; placeholder?: string; maxLength?: number; minLength?: number; password?: boolean; subtitle?: string; extra?: ReactNode }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const submit = (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError(null);
    p.finish({ mfaType: type, data: type === "backup" ? value.replace(/-/g, "") : value }).catch((er: Error) => setError(er.message)).finally(() => setBusy(false));
  };
  const need = type === "password" ? 1 : type === "backup" ? 8 : 6;
  return (
    <form onSubmit={submit}>
      <Header subtitle={subtitle} onClose={p.onClose} />
      <Body>
        <div className="cv-mfa-row">
          <TextInput label={label} inputRef={ref} value={value} onChange={(v) => { setValue(v); setError(null); }} placeholder={placeholder} maxLength={maxLength} minLength={minLength} type={password ? "password" : "text"} revealable={password} spellCheck={false} disabled={busy} />
          {extra}
        </div>
        <ErrorText error={error} />
      </Body>
      <Footer methods={p.methods} setSlide={p.setSlide} showConfirm disabled={value.length < need} submitting={busy} />
    </form>
  );
}

function BackupWarning(p: SlideProps) {
  const [n, setN] = useState(10);
  useEffect(() => { if (n > 0) { const id = setTimeout(() => setN((x) => x - 1), 1000); return () => clearTimeout(id); } }, [n]);
  return (
    <>
      <Header subtitle="Slow down! Are you sure?" onClose={p.onClose} />
      <Body>
        <Text variant="body-md/normal" style={{ whiteSpace: "pre-line" }}>{"Backup codes can only be used one time each and are for emergency access to your account!\n\nIf you have access to any of your other methods, select “Verify with something else” to go back.\n\n"}</Text>
        <Text variant="body-md/normal">{n > 0 ? `If you do not have access to any other methods, the button below will activate in ${n} seconds.` : "If you do not have access to any other methods, use the other button below to proceed."}</Text>
      </Body>
      <Footer methods={p.methods} setSlide={p.setSlide} trailing={<Button variant="primary" text="I'm sure, use a backup code" onClick={() => p.setSlide("backup_ack")} disabled={n > 0} loading={n > 0} fullWidth />} />
    </>
  );
}

function Select({ methods, setSlide, onClose }: SlideProps) {
  return (
    <>
      <Header subtitle="This extra step shows it's really you." onClose={onClose} />
      <Body>
        {methods.map((m) => (
          <button key={m} type="button" className="cv-mfa-method" onClick={() => setSlide(m)}>
            <Text className="cv-mfa-method-label" variant="body-md/semibold">{LABELS[m]}</Text>
            <ChevronSmallRightIcon size="custom" width={20} height={20} color="currentColor" />
          </button>
        ))}
      </Body>
    </>
  );
}

function WebAuthn(p: SlideProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = () => { setBusy(true); setError(null); setTimeout(() => { setBusy(false); setError("An error occurred. Please try again."); }, 900); };
  return (
    <>
      <Header onClose={p.onClose} />
      {error && <Body><ErrorText error={error} /></Body>}
      <Footer methods={p.methods} setSlide={p.setSlide} trailing={<Button variant="primary" text="Authenticate with a passkey or security key" loading={busy} onClick={go} fullWidth />} />
    </>
  );
}

function MFAFlow({ methods, onFinish, onClose }: { methods: Method[]; onFinish: Finish; onClose: () => void }) {
  const [slide, setSlide] = useState<Slide>(methods[0] ?? "select");
  const [sent, setSent] = useState(false);
  useEffect(() => { if (slide === "sms") { setSent(false); const id = setTimeout(() => setSent(true), 600); return () => clearTimeout(id); } }, [slide]);
  const finish: Finish = async (r) => { await onFinish(r); onClose(); };
  const p: SlideProps = { methods, finish, setSlide, onClose };
  return (
    <div className="cv-mfa-slides" key={slide}>
      {slide === "select" && <Select {...p} />}
      {slide === "webauthn" && <WebAuthn {...p} />}
      {slide === "totp" && <CodeSlide {...p} type="totp" label="Enter Discord Auth Code" placeholder="6-digit authentication code" maxLength={6} minLength={6} />}
      {slide === "sms" && <CodeSlide {...p} type="sms" label="Enter Discord Auth Code" placeholder="6-digit authentication code" maxLength={10} subtitle={sent ? "We've sent a message to ••• ••• 1234.  Please enter the code you received." : "Sending..."} extra={<Button variant="secondary" text="Resend SMS?" />} />}
      {slide === "backup" && <BackupWarning {...p} />}
      {slide === "backup_ack" && <CodeSlide {...p} type="backup" label="Enter Discord Backup Code" placeholder="8-digit backup code" maxLength={11} minLength={8} />}
      {slide === "password" && <CodeSlide {...p} type="password" label="Password" password />}
    </div>
  );
}

export function MfaModalStory(p: { hasPassword: boolean; hasTotp: boolean; hasSms: boolean; hasWebauthn: boolean; hasBackup: boolean; simulateError: string | boolean }) {
  const [open, setOpen] = useState(false);
  const methods = ([p.hasWebauthn && "webauthn", p.hasTotp && "totp", p.hasSms && "sms", p.hasBackup && "backup", p.hasPassword && "password"].filter(Boolean) as Method[]);
  const list: Method[] = methods.length ? methods : ["password"];
  const fail = p.simulateError === true || p.simulateError === "true";
  return (
    <Stack align="center">
      {p.hasWebauthn && <Text variant="body-sm/normal" color="text-muted">Note: WebAuthn UI will appear but will always error</Text>}
      <Button variant="primary" text="Open MFA Modal" onClick={() => setOpen(true)} />
      <BaseModal open={open} size="sm" className="cv-mfa-modal" aria-label="Multi-Factor Authentication" onClose={() => setOpen(false)}>
        <MFAFlow key={String(open) + list.join()} methods={list} onClose={() => setOpen(false)} onFinish={() => new Promise<void>((res, rej) => setTimeout(() => (fail ? rej(new Error("simulated error")) : res()), 500))} />
      </BaseModal>
    </Stack>
  );
}
