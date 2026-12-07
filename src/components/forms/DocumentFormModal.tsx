import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { DocumentCategory } from '../../types';

interface DocumentFormModalProps {
  open: boolean;
  onClose: () => void;
  defaultPartnerId?: string;
  defaultCollaborationId?: string;
}

const DOC_CATEGORIES: DocumentCategory[] = [
  'Conventions',
  'Accords',
  'Comptes rendus',
  'Présentations',
  'Documents institutionnels',
  'Rapports',
  'Propositions',
  'Autres',
];

export const DocumentFormModal: React.FC<DocumentFormModalProps> = ({
  open,
  onClose,
  defaultPartnerId,
  defaultCollaborationId,
}) => {
  const { state, addDocument } = useConnectHub();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Conventions');
  const [partnerId, setPartnerId] = useState('');
  const [collaborationId, setCollaborationId] = useState('');
  const [fileType, setFileType] = useState<'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'TXT'>('PDF');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName('');
    setCategory('Conventions');
    setPartnerId(defaultPartnerId || '');
    setCollaborationId(defaultCollaborationId || '');
    setFileType('PDF');
    setSummary('');
    setError('');
  }, [defaultCollaborationId, defaultPartnerId, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Veuillez saisir le nom du document.');
      return;
    }
    addDocument({
      name: name.trim(),
      category,
      partnerId: partnerId || undefined,
      collaborationId: collaborationId || undefined,
      authorId: state.currentUserId,
      fileType,
      fileSizeLabel: `${(Math.random() * 1.9 + 0.3).toFixed(1).replace('.', ',')} Mo`,
      summary: summary.trim() || 'Document de démonstration référencé dans ConnectHub.',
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
      title="Ajouter un document de démonstration"
      subtitle="Référencement local sans stockage cloud externe"
      maxWidthClass="max-w-lg"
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
            form="document-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            Ajouter le document
          </button>
        </>
      }
    >
      <form id="document-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div>
          <label className={labelCls}>Nom du document *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Convention de partenariat 2027..."
            className={inputCls}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Catégorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              className={inputCls}
            >
              {DOC_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Type de fichier</label>
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value as 'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'TXT')}
              className={inputCls}
            >
              <option value="PDF">PDF</option>
              <option value="DOCX">DOCX</option>
              <option value="XLSX">XLSX</option>
              <option value="PPTX">PPTX</option>
              <option value="TXT">TXT</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Partenaire associé</label>
          <select
            value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            className={inputCls}
          >
            <option value="">Aucun partenaire spécifique</option>
            {state.partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Collaboration associée</label>
          <select
            value={collaborationId}
            onChange={(e) => setCollaborationId(e.target.value)}
            className={inputCls}
          >
            <option value="">Aucune collaboration</option>
            {state.collaborations.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Résumé / objet du document</label>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={inputCls}
          />
        </div>
      </form>
    </Modal>
  );
};
