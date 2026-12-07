import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { Contact } from '../../types';

interface ContactFormModalProps {
  open: boolean;
  onClose: () => void;
  editingContact?: Contact | null;
  defaultPartnerId?: string;
}

export const ContactFormModal: React.FC<ContactFormModalProps> = ({
  open,
  onClose,
  editingContact,
  defaultPartnerId,
}) => {
  const { state, saveContact } = useConnectHub();

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('');
  const [linkMode, setLinkMode] = useState<'partner' | 'independent'>('partner');
  const [partnerId, setPartnerId] = useState('');
  const [independentRelation, setIndependentRelation] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Antananarivo');
  const [expertise, setExpertise] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingContact) {
      setFullName(editingContact.fullName);
      setRole(editingContact.role);
      setLinkMode(editingContact.partnerId ? 'partner' : 'independent');
      setPartnerId(editingContact.partnerId || state.partners[0]?.id || '');
      setIndependentRelation(editingContact.independentRelation || '');
      setEmail(editingContact.email);
      setPhone(editingContact.phone);
      setLocation(editingContact.location);
      setExpertise(editingContact.expertise);
      setIsPrimary(editingContact.isPrimary);
      setNotes(editingContact.notes);
    } else {
      setFullName('');
      setRole('');
      setLinkMode('partner');
      setPartnerId(defaultPartnerId || state.partners[0]?.id || '');
      setIndependentRelation('');
      setEmail('');
      setPhone('');
      setLocation('Antananarivo');
      setExpertise('');
      setIsPrimary(false);
      setNotes('');
    }
    setError('');
  }, [defaultPartnerId, editingContact, open, state.partners]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !role.trim() || !email.trim()) {
      setError('Veuillez renseigner le nom complet, la fonction et l’email.');
      return;
    }
    if (linkMode === 'partner' && !partnerId) {
      setError('Veuillez sélectionner une organisation partenaire.');
      return;
    }
    if (linkMode === 'independent' && !independentRelation.trim()) {
      setError('Veuillez préciser la relation du contact indépendant.');
      return;
    }

    saveContact({
      id: editingContact?.id,
      fullName: fullName.trim(),
      role: role.trim(),
      partnerId: linkMode === 'partner' ? partnerId : undefined,
      independentRelation: linkMode === 'independent' ? independentRelation.trim() : undefined,
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      expertise: expertise.trim() || 'Relations partenariales',
      isPrimary: linkMode === 'partner' ? isPrimary : false,
      notes: notes.trim(),
      archived: editingContact?.archived ?? false,
    });
    onClose();
  };

  const inputCls =
    'w-full px-3 py-1.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]';
  const labelCls = 'block text-xs font-medium text-[var(--text-secondary)] mb-1';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingContact ? 'Modifier le contact' : 'Nouveau contact'}
      subtitle="Personne référente rattachée à une organisation ou intervenant indépendant"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium rounded-[6px] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          >
            Annuler
          </button>
          <button
            type="submit"
            form="contact-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingContact ? 'Enregistrer' : 'Créer le contact'}
          </button>
        </>
      }
    >
      <form id="contact-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Nom complet *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex. Andry RAKOTONDRABE"
              className={inputCls}
              required
            />
          </div>
          <div>
            <label className={labelCls}>Fonction *</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ex. Directeur des Partenariats"
              className={inputCls}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Rattachement</label>
            <div className="flex items-center gap-2 mb-2">
              <button
                type="button"
                onClick={() => setLinkMode('partner')}
                className={`px-3 py-1.5 text-xs rounded-[6px] border ${
                  linkMode === 'partner'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Organisation partenaire
              </button>
              <button
                type="button"
                onClick={() => setLinkMode('independent')}
                className={`px-3 py-1.5 text-xs rounded-[6px] border ${
                  linkMode === 'independent'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Contact indépendant
              </button>
            </div>

            {linkMode === 'partner' ? (
              <select
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                className={inputCls}
              >
                {state.partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.location})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={independentRelation}
                onChange={(e) => setIndependentRelation(e.target.value)}
                placeholder="Précisez le cadre de relation (consultant, modérateur, expert...)"
                className={inputCls}
              />
            )}
          </div>

          <div>
            <label className={labelCls}>Email professionnel *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Téléphone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+261 34 ..."
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Localisation</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Domaine d’expertise</label>
            <input
              type="text"
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              placeholder="Ex. Financement PME, PPP..."
              className={inputCls}
            />
          </div>

          {linkMode === 'partner' && (
            <div className="sm:col-span-2 flex items-center gap-2 pt-1">
              <input
                id="is-primary-contact"
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="rounded border-[var(--border-strong)]"
              />
              <label htmlFor="is-primary-contact" className="text-xs text-[var(--text-secondary)]">
                Désigner comme contact principal de l’organisation
              </label>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className={labelCls}>Notes professionnelles</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
