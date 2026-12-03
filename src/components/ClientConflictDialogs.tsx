import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from '@mui/material';
import type {
  ClientCompletable,
  ClientConflictField,
  ClientConflictState,
  ClientSearchResult,
  PublicClient,
} from '../api/operatorClients';

function clientLabel(client: PublicClient): string {
  return `${client.firstName} ${client.lastName}`.trim() || `Client n° ${client.id}`;
}

interface ClientConflictDialogProps {
  conflict: ClientConflictState | null;
  onUseClient: (client: PublicClient) => void;
  onCorrect: (field: ClientConflictField) => void;
}

/**
 * R008-AC-04 — conflit bloquant : même téléphone ou même email qu'un client
 * existant. Pas d'échappatoire par la touche Échap ou le fond : il faut
 * choisir « Utiliser ce client » ou corriger le champ en cause.
 */
export const ClientConflictDialog: React.FC<ClientConflictDialogProps> = ({
  conflict,
  onUseClient,
  onCorrect,
}) => {
  const fieldLabel = conflict?.field === 'phone' ? 'téléphone' : 'email';
  return (
    <Dialog open={conflict !== null} disableEscapeKeyDown>
      {conflict && (
        <>
          <DialogTitle>Ce {fieldLabel} existe déjà</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Un client a déjà ce {fieldLabel} : <strong>{clientLabel(conflict.client)}</strong>.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => onCorrect(conflict.field)}>
              Corriger {conflict.field === 'phone' ? 'le téléphone' : "l'email"}
            </Button>
            <Button variant="contained" onClick={() => onUseClient(conflict.client)}>
              Utiliser ce client
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
};

interface ClientSimilarDialogProps {
  clients: ClientSearchResult[] | null;
  onUseClient: (client: PublicClient) => void;
  onCreateNew: () => void;
}

/**
 * R008-AC-04 — suggestion non bloquante sur un nom proche : « Ce client
 * existe peut-être déjà ». Fermer la fenêtre équivaut à créer un nouveau
 * client, comme le bouton dédié.
 */
export const ClientSimilarDialog: React.FC<ClientSimilarDialogProps> = ({
  clients,
  onUseClient,
  onCreateNew,
}) => {
  const list = clients ?? [];
  const first = list[0];
  return (
    <Dialog open={clients !== null} onClose={onCreateNew}>
      <DialogTitle>Ce client existe peut-être déjà</DialogTitle>
      <DialogContent>
        {list.map((client) => (
          <DialogContentText key={client.id} sx={{ mb: 1 }}>
            <strong>{clientLabel(client)}</strong>
            {client.phone ? ` — ${client.phone}` : ''}
            {client.city ? ` — ${client.city}` : ''} — {client.repairCount} passage
            {client.repairCount > 1 ? 's' : ''}
          </DialogContentText>
        ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCreateNew}>Créer un nouveau client</Button>
        <Button
          variant="contained"
          onClick={() => first && onUseClient(first)}
          disabled={!first}
        >
          Utiliser ce client
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface ClientCandidatesDialogProps {
  candidates: ClientCompletable[] | null;
  onComplete: (candidate: ClientCompletable) => void;
  onCreateNew: () => void;
  onBack: () => void;
}

/**
 * FORESTAR-248 (D-18) — « Est-ce lui ? » : des fiches sans téléphone ni e-mail
 * (clients du magasin) portent un nom proche de la saisie. Choisir l'une d'elles
 * la complète avec les coordonnées saisies, au lieu d'en créer une seconde. Le
 * nom ne relie jamais seul : c'est l'opérateur qui choisit. Fermer la fenêtre
 * rend la main au formulaire sans rien envoyer.
 */
export const ClientCandidatesDialog: React.FC<ClientCandidatesDialogProps> = ({
  candidates,
  onComplete,
  onCreateNew,
  onBack,
}) => (
  <Dialog open={candidates !== null} onClose={onBack} fullWidth maxWidth="sm">
    <DialogTitle>Est-ce lui ?</DialogTitle>
    <DialogContent>
      <DialogContentText sx={{ mb: 2 }}>
        Des clients sans téléphone ni e-mail ont un nom proche. Si c&apos;est lui,
        ses coordonnées seront complétées avec votre saisie.
      </DialogContentText>
      {(candidates ?? []).map((candidate) => (
        <Box
          key={candidate.id}
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            p: 1.5,
            mb: 1,
          }}
        >
          <Typography sx={{ flex: '1 1 220px' }}>{candidate.label}</Typography>
          <Button variant="contained" onClick={() => onComplete(candidate)}>
            C&apos;est lui, compléter
          </Button>
        </Box>
      ))}
    </DialogContent>
    <DialogActions>
      <Button onClick={onBack}>Revenir au formulaire</Button>
      <Button onClick={onCreateNew}>Créer un nouveau client</Button>
    </DialogActions>
  </Dialog>
);
