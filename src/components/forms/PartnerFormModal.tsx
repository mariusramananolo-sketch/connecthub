import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import {
  CollaborationLevel,
  Partner,
  PartnerCategory,
  PartnerStatus,
  RelationType,
} from '../../types';

interface PartnerFormModalProps {
  open: boolean;
  onClose: () => void;
  editingPartner?: Partner | null;
}

const RELATION_TYPES: RelationType[] = [
  'Institutionnelle',
  'Technique',
  'Financière',
  'Académique',
  'Commerciale',
  'Mixte',
];

const COLLAB_LEVELS: CollaborationLevel[] = [
  'Stratégique',
  'Opérationnel',
  'Occasionnel',
  'Exploratoire',
];

const STATUSES: PartnerStatus[] = ['Actif', 'En prospection', 'En pause', 'Archivé'];

export const PartnerFormModal: React.FC<PartnerFormModalProps> = ({
  open,
  onClose,
  editingPartner,
}) => {
  const { state, savePartner } = useConnectHub();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<PartnerCategory>('Institution publique');
  const [sector, setSector] = useState('');
  const [location, setLocation] = useState('Antananarivo');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [mission, setMission] = useState('');
  const [domainsText, setDomainsText] = useState('');
  const [relationType, setRelationType] = useState<RelationType>('Institutionnelle');
  const [collaborationLevel, setCollaborationLevel] =
    useState<CollaborationLevel>('Opérationnel');
  const [status, setStatus] = useState<PartnerStatus>('Actif');
  const [ownerId, setOwnerId] = useState(state.currentUserId);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingPartner) {
      setName(editingPartner.name);
      setCategory(editingPartner.category);
      setSector(editingPartner.sector);
      setLocation(editingPartner.location);
      setAddress(editingPartner.address);
      setWebsite(editingPartner.website);
      setPhone(editingPartner.phone);
      setEmail(editingPartner.email);
      setDescription(editingPartner.description);
      setMission(editingPartner.mission);
      setDomainsText(editingPartner.interventionDomains.join(', '));
      setRelationType(editingPartner.relationType);
      setCollaborationLevel(editingPartner.collaborationLevel);
      setStatus(editingPartner.status);
      setOwnerId(editingPartner.ownerId);
    } else {
      setName('');
      setCategory('Entreprise privée');
      setSector('');
      setLocation('Antananarivo');
      setAddress('');
      setWebsite('');
      setPhone('');
      setEmail('');
      setDescription('');
      setMission('');
      setDomainsText('');
      setRelationType('Mixte');
      setCollaborationLevel('Opérationnel');
      setStatus('Actif');
      setOwnerId(state.currentUserId);
    }
    setError('');
  }, [editingPartner, open, state.currentUserId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sector.trim() || !location.trim()) {
      setError('Veuillez renseigner le nom, le secteur et la localisation du partenaire.');
      return;
    }
    savePartner({
      id: editingPartner?.id,
      name: name.trim(),
      category,
      sector: sector.trim(),
      location: location.trim(),
      address: address.trim(),
      website: website.trim(),
      phone: phone.trim(),
      email: email.trim(),
      description: description.trim() || 'Organisation partenaire enregistrée dans ConnectHub.',
      mission: mission.trim() || 'Collaboration institutionnelle et développement territorial.',
      interventionDomains: domainsText
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      relationType,
      collaborationLevel,
      status,
      ownerId,
      primaryContactId: editingPartner?.primaryContactId,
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
      title={editingPartner ? 'Modifier la fiche partenaire' : 'Nouveau partenaire'}
      subtitle="Enregistrement structuré de l’organisation partenaire"
      maxWidthClass="max-w-2xl"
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
            form="partner-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingPartner ? 'Enregistrer les modifications' : 'Créer le partenaire'}
          </button>
        </>
      }
    >
      <form id="partner-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Nom de l’organisation *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Chambre Consulaire..."
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Catégorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PartnerCategory)}
              className={inputCls}
            >
              {state.settings.partnerCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Secteur d’activité *</label>
            <input
              type="text"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="Ex. Agro-industrie, Finance..."
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Localisation *</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Antananarivo, Toamasina..."
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Responsable interne</label>
            <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={inputCls}>
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Type de relation</label>
            <select
              value={relationType}
              onChange={(e) => setRelationType(e.target.value as RelationType)}
              className={inputCls}
            >
              {RELATION_TYPES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Niveau de collaboration</label>
            <select
              value={collaborationLevel}
              onChange={(e) => setCollaborationLevel(e.target.value as CollaborationLevel)}
              className={inputCls}
            >
              {COLLAB_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PartnerStatus)}
              className={inputCls}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Email institutionnel</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@organisation.example"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Téléphone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+261 20 ..."
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Site web</label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Adresse complète</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Domaines d’intervention (séparés par des virgules)</label>
            <input
              type="text"
              value={domainsText}
              onChange={(e) => setDomainsText(e.target.value)}
              placeholder="Ex. Financement PME, Formation, Énergie solaire"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Mission</label>
            <textarea
              rows={2}
              value={mission}
              onChange={(e) => setMission(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
