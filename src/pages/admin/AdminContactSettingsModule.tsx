import { useEffect, useState, type FormEvent } from 'react';
import { Save, MapPin, Phone, Mail, Clock, Globe } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { ContactParameters } from '../../types';

export function AdminContactSettingsModule({ onDataChanged }: { onDataChanged: () => void }) {
  const [form, setForm] = useState<ContactParameters | null>(null);
  const [phonesText, setPhonesText] = useState('');
  const [emailsText, setEmailsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ contact: ContactParameters }>('/api/parametres')
      .then((res) => {
        setForm(res.contact);
        setPhonesText(res.contact.telephones.join(', '));
        setEmailsText(res.contact.courriels.join(', '));
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Impossible de charger les paramètres.'));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError(null);
    setNotice(null);
    setSaving(true);

    const telephones = phonesText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const courriels = emailsText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const payload: ContactParameters = {
        ...form,
        telephones,
        courriels,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      };
      const res = await apiFetch<{ contact: ContactParameters }>('/api/admin/parametres', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setForm(res.contact);
      setNotice('Paramètres de contact mis à jour sur tout le site public.');
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <div className="h-48 bg-white rounded-xl border border-black/10 animate-pulse" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {error && (
        <div role="alert" className="rounded-lg bg-[#B01E23]/10 border border-[#B01E23] p-3.5 text-xs font-semibold text-[#7A1A1E]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-300 p-3.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      <div className="bg-white rounded-xl border border-black/10 p-6 space-y-5">
        <div className="flex items-center gap-2 text-[#B01E23]">
          <MapPin className="w-4 h-4" />
          <h2 className="font-display text-base font-bold text-[#1A1A1A]">
            Coordonnées & Localisation officielle
          </h2>
        </div>

        <div>
          <label htmlFor="param-adresse" className="block text-xs font-bold uppercase mb-1">
            Adresse physique (pied de page & page Contact) *
          </label>
          <input
            id="param-adresse"
            type="text"
            required
            value={form.adresse}
            onChange={(e) => setForm({ ...form, adresse: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="param-phones" className="flex items-center gap-1.5 text-xs font-bold uppercase mb-1">
              <Phone className="w-3.5 h-3.5 text-[#B01E23]" />
              <span>Téléphones (séparés par une virgule) *</span>
            </label>
            <textarea
              id="param-phones"
              rows={3}
              required
              value={phonesText}
              onChange={(e) => setPhonesText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
            />
          </div>
          <div>
            <label htmlFor="param-emails" className="flex items-center gap-1.5 text-xs font-bold uppercase mb-1">
              <Mail className="w-3.5 h-3.5 text-[#B01E23]" />
              <span>Courriels (séparés par une virgule) *</span>
            </label>
            <textarea
              id="param-emails"
              rows={3}
              required
              value={emailsText}
              onChange={(e) => setEmailsText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 focus:outline-none focus:border-[#B01E23]"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-black/10 p-6 space-y-5">
        <div className="flex items-center gap-2 text-[#B01E23]">
          <Clock className="w-4 h-4" />
          <h2 className="font-display text-base font-bold text-[#1A1A1A]">
            Horaires d’ouverture & Réseaux
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="param-hor-lj" className="block text-xs font-bold uppercase mb-1">
              Lundi – Jeudi *
            </label>
            <input
              id="param-hor-lj"
              type="text"
              required
              value={form.horaires_lundi_jeudi}
              onChange={(e) => setForm({ ...form, horaires_lundi_jeudi: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="param-hor-ven" className="block text-xs font-bold uppercase mb-1">
              Vendredi *
            </label>
            <input
              id="param-hor-ven"
              type="text"
              required
              value={form.horaires_vendredi}
              onChange={(e) => setForm({ ...form, horaires_vendredi: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="param-fb" className="flex items-center gap-1.5 text-xs font-bold uppercase mb-1">
              <Globe className="w-3.5 h-3.5 text-[#B01E23]" />
              <span>URL Facebook officielle *</span>
            </label>
            <input
              id="param-fb"
              type="url"
              required
              value={form.facebook_url}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
            />
          </div>
          <div>
            <label htmlFor="param-wa" className="block text-xs font-bold uppercase mb-1">
              Numéro WhatsApp *
            </label>
            <input
              id="param-wa"
              type="text"
              required
              value={form.whatsapp_numero}
              onChange={(e) => setForm({ ...form, whatsapp_numero: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-black/8">
          <div>
            <label htmlFor="param-lat" className="block text-xs font-bold uppercase mb-1">
              Latitude
            </label>
            <input
              id="param-lat"
              type="number"
              step="0.0001"
              required
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 font-mono-tabular"
            />
          </div>
          <div>
            <label htmlFor="param-lng" className="block text-xs font-bold uppercase mb-1">
              Longitude
            </label>
            <input
              id="param-lng"
              type="number"
              step="0.0001"
              required
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15 font-mono-tabular"
            />
          </div>
          <div>
            <label htmlFor="param-repere" className="block text-xs font-bold uppercase mb-1">
              Repère carte
            </label>
            <input
              id="param-repere"
              type="text"
              required
              value={form.repere_carte}
              onChange={(e) => setForm({ ...form, repere_carte: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/15"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Enregistrement...' : 'Enregistrer les coordonnées'}</span>
        </button>
      </div>
    </form>
  );
}
