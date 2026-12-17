import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';

describe('Modal', () => {
  it('não tira o foco do campo quando a página renderiza de novo', async () => {
    const { rerender } = render(
      <Modal open title="Teste" onClose={() => {}}><input aria-label="Nome" /></Modal>,
    );
    const input = screen.getByLabelText('Nome');
    await userEvent.click(input);
    expect(input).toHaveFocus();
    // Um novo onClose (função recriada a cada renderização) não pode mexer no foco.
    rerender(<Modal open title="Teste" onClose={() => {}}><input aria-label="Nome" /></Modal>);
    expect(input).toHaveFocus();
  });

  it('Esc chama o onClose mais recente', async () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<Modal open title="Teste" onClose={first}>x</Modal>);
    rerender(<Modal open title="Teste" onClose={latest}>x</Modal>);
    await userEvent.keyboard('{Escape}');
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);
  });
});

describe('ConfirmDialog', () => {
  it('continua aberto (sem erro solto) quando a ação falha', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn().mockRejectedValue(new Error('falhou'));
    render(<ConfirmDialog open title="Excluir" message="Tem certeza?" onConfirm={onConfirm} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirm).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeEnabled();
  });
});
