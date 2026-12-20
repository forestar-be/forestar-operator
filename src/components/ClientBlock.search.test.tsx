import '@testing-library/jest-dom';
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ClientBlock from './ClientBlock';
import { searchOperatorClients } from '../api/operatorClients';

// FORESTAR-249 : recherche par numéro de fiche à la tablette (P-4, P-5).
jest.mock('../api/operatorClients', () => ({
  ...jest.requireActual('../api/operatorClients'),
  searchOperatorClients: jest.fn(),
}));

const summary = (over: Record<string, unknown>) => ({
  firstName: '',
  lastName: '',
  company: '',
  phone: '',
  email: '',
  address: '',
  postalCode: '',
  city: '',
  origin: 'OPERATOR',
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  repairCount: 0,
  lastEntryDate: null,
  ...over,
});

function setup(results: unknown[]) {
  (searchOperatorClients as jest.Mock).mockResolvedValue(results);
  const onSelectClient = jest.fn();
  render(
    <ClientBlock
      fields={[]}
      renderField={() => null}
      selectedClient={null}
      onSelectClient={onSelectClient}
      apiUrl="http://api"
      token="t"
      onUnauthorized={jest.fn()}
    />,
  );
  return { onSelectClient };
}

async function type(value: string) {
  jest.useFakeTimers();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value } });
  await act(async () => {
    jest.advanceTimersByTime(400);
  });
  jest.useRealTimers();
}

describe('recherche par numéro (FORESTAR-249)', () => {
  it('la fiche exacte montre son numéro et son code, Entrée la choisit', async () => {
    const { onSelectClient } = setup([
      summary({ id: 1234, lastName: 'Exact', code: 'CL0012', match: 'number' }),
      summary({ id: 51234, lastName: 'Partiel', match: null }),
    ]);
    await type('1234');
    const strong = await screen.findByText('1234', { selector: 'strong' });
    expect(strong.parentElement).toHaveTextContent(
      'N° client 1234 · Code Dolibarr CL0012',
    );
    expect(screen.getByText(/Entrée pour choisir/)).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });
    expect(onSelectClient).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1234 }),
    );
  });

  it('deux fiches exactes : Entrée ne choisit rien', async () => {
    const { onSelectClient } = setup([
      summary({ id: 1, lastName: 'Un', match: 'phone' }),
      summary({ id: 2, lastName: 'Deux', match: 'phone' }),
    ]);
    await type('0470112233');
    await screen.findByText('Deux');
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });
    expect(onSelectClient).not.toHaveBeenCalled();
  });

  it('un numéro d’un chiffre se cherche', async () => {
    setup([summary({ id: 7, lastName: 'Sept', match: 'number' })]);
    await type('7');
    expect(searchOperatorClients).toHaveBeenCalledWith(
      'http://api',
      't',
      '7',
      expect.any(Function),
    );
  });
});
