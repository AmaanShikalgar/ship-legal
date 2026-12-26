'use client';
import { supabase } from '../../lib/supabase';
import { identify } from '../../lib/analytics';

export default function SignUp() {
  async function submit(form: FormData) {
    const email = String(form.get('email'));
    const { data } = await supabase.auth.signUp({ email, password: String(form.get('password')) });
    if (data.user) identify({ id: data.user.id, email });
  }
  return (
    <form action={submit}>
      <input name="email" type="email" />
      <input name="password" type="password" />
      <button>Create account</button>
    </form>
  );
}
