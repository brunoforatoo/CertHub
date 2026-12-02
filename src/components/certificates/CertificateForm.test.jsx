import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CertificateForm from './CertificateForm';

const categories = [{ id: 'c1', name: 'Tecnologia', color: '#4f46e5' }];

describe('CertificateForm', () => {
  it('não envia sem arquivo e campos obrigatórios', async () => {
    const onSubmit = vi.fn();
    render(<CertificateForm categories={categories} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Informe o título.')).toBeInTheDocument();
    expect(screen.getByText('Selecione o arquivo do certificado.')).toBeInTheDocument();
  });

  it('rejeita arquivo com formato inválido', async () => {
    render(<CertificateForm categories={categories} onSubmit={vi.fn()} onCancel={() => {}} />);
    const input = screen.getByLabelText('Selecionar arquivo do certificado');
    await userEvent.upload(input, new File(['x'], 'nota.txt', { type: 'text/plain' }), { applyAccept: false });
    expect(screen.getByRole('alert')).toHaveTextContent('Formato não suportado');
  });

  it('envia dados válidos com o arquivo', async () => {
    const onSubmit = vi.fn();
    render(<CertificateForm categories={categories} onSubmit={onSubmit} onCancel={() => {}} />);
    const file = new File(['%PDF-1.4'], 'cert.pdf', { type: 'application/pdf' });
    await userEvent.upload(screen.getByLabelText('Selecionar arquivo do certificado'), file);
    await userEvent.type(screen.getByLabelText(/Título/), 'Curso X');
    await userEvent.type(screen.getByLabelText(/Instituição emissora/), 'Escola Y');
    await userEvent.type(screen.getByLabelText(/Data de emissão/), '2024-05-10');
    await userEvent.selectOptions(screen.getByLabelText('Categoria'), 'c1');
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const [values, sentFile] = onSubmit.mock.calls[0];
    expect(values).toMatchObject({ title: 'Curso X', issuer: 'Escola Y', issueDate: '2024-05-10', categoryId: 'c1' });
    expect(sentFile.name).toBe('cert.pdf');
  });
});
