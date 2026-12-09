import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Camera, UserPlus, ShieldAlert, Check } from 'lucide-react';

export default function ProfileModal({ isOpen, onClose, userEmail, onProfileUpdated }) {
  const [tab, setTab] = useState('profile'); // 'profile' | 'family'
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [emergencyVaultPin, setEmergencyVaultPin] = useState('');

  // Family member fields
  const [familyList, setFamilyList] = useState([]);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPin, setMemberPin] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    loadData();
  }, [isOpen]);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (prof) {
      setFullName(prof.full_name || '');
      setAvatarUrl(prof.avatar_url || '');
      setPhone(prof.phone || '');
      setAdditionalInfo(prof.additional_info || '');
      setEmergencyVaultPin(prof.emergency_vault_pin || '');
    }

    const { data: fam } = await supabase
      .from('family_members')
      .select('*')
      .order('created_at', { ascending: false });

    if (fam) setFamilyList(fam);
  };

  // Convert selected photo to a compact base64 string
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setAvatarUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      full_name: fullName,
      avatar_url: avatarUrl,
      phone,
      additional_info: additionalInfo,
      emergency_vault_pin: emergencyVaultPin,
      updated_at: new Date().toISOString(),
    });

    setLoading(false);
    if (!error) {
      setMsg('Profile saved!');
      if (onProfileUpdated) onProfileUpdated({ fullName, avatarUrl });
    } else {
      setMsg(error.message);
    }
  };

  const addFamilyMember = async (e) => {
    e.preventDefault();
    if (memberPin.length !== 4) {
      setMsg('Family PIN must be exactly 4 digits.');
      return;
    }
    setLoading(true);
    setMsg('');

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // 1. Save member record in family_members table (for your admin reference)
    const { error: dbErr } = await supabase.from('family_members').insert([
      {
        added_by: user.id,
        member_name: memberName,
        member_email: memberEmail,
        member_pin: memberPin,
      },
    ]);

    if (dbErr) {
      setMsg(dbErr.message);
      setLoading(false);
      return;
    }

    setMemberName('');
    setMemberEmail('');
    setMemberPin('');
    setMsg('Family member added! They can now use "Create Account" or "Login" with this Email & 4-digit PIN.');
    await loadData();
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl bg-[#0e1e2e] border border-[#1a3147] p-5 text-slate-100 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Profile &amp; Family</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#0b1926] p-1 rounded-xl border border-[#1a3147]">
          <button
            type="button"
            onClick={() => { setTab('profile'); setMsg(''); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === 'profile' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            My Profile
          </button>
          <button
            type="button"
            onClick={() => { setTab('family'); setMsg(''); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === 'family' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Add Family Member
          </button>
        </div>

        {msg && (
          <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5 flex items-center gap-1.5">
            <Check size={14} /> {msg}
          </p>
        )}

        {tab === 'profile' ? (
          <form onSubmit={saveProfile} className="space-y-3">
            {/* Avatar Upload */}
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-full bg-[#0b1926] border border-[#1a3147] overflow-hidden flex items-center justify-center text-emerald-400 font-bold text-lg">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  (fullName || userEmail || 'SD').slice(0, 2).toUpperCase()
                )}
              </div>
              <label className="px-3 py-2 rounded-xl bg-[#0b1926] border border-[#1a3147] text-xs font-semibold text-sky-400 flex items-center gap-1.5 cursor-pointer">
                <Camera size={14} /> Change Photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Full Name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Souvik Das"
                className="w-full px-3 py-2 rounded-xl bg-[#08141e] border border-[#1a3147] text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Phone / Contact</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full px-3 py-2 rounded-xl bg-[#08141e] border border-[#1a3147] text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Additional Info / Nominee Note</label>
              <textarea
                rows={2}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Blood group, nominee details, or notes..."
                className="w-full px-3 py-2 rounded-xl bg-[#08141e] border border-[#1a3147] text-sm text-white"
              />
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
              <label className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <ShieldAlert size={14} /> Emergency Vault PIN Backup
              </label>
              <input
                value={emergencyVaultPin}
                onChange={(e) => setEmergencyVaultPin(e.target.value)}
                placeholder="Save Vault PIN here for family emergency recovery"
                className="w-full px-3 py-2 rounded-lg bg-[#08141e] border border-[#1a3147] text-xs text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm cursor-pointer"
            >
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <form onSubmit={addFamilyMember} className="space-y-3">
              <input
                required
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Family Member Name"
                className="w-full px-3 py-2 rounded-xl bg-[#08141e] border border-[#1a3147] text-sm text-white"
              />
              <input
                required
                type="email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="Family Member Email"
                className="w-full px-3 py-2 rounded-xl bg-[#08141e] border border-[#1a3147] text-sm text-white"
              />
              <input
                required
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={memberPin}
                onChange={(e) => setMemberPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="Assign 4-Digit PIN"
                className="w-full px-3 py-2 rounded-xl bg-[#08141e] border border-[#1a3147] text-sm text-white tracking-widest"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-sky-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserPlus size={15} /> Add Family Member
              </button>
            </form>

            {/* Saved Family List */}
            {familyList.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#1a3147]">
                <p className="text-xs font-semibold text-slate-400">Added Family Members</p>
                {familyList.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#0b1926] border border-[#1a3147]"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{m.member_name}</p>
                      <p className="text-[11px] text-slate-400">{m.member_email}</p>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 rounded-lg bg-[#08141e] text-emerald-400 border border-[#1a3147]">
                      PIN: {m.member_pin}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}