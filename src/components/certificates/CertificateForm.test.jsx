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
    await userEvent.type(screen.getByLabelText(/Carga horária/), '07:30');
    await userEvent.type(screen.getByLabelText('Início do curso'), '2024-03-10');
    await userEvent.type(screen.getByLabelText('Término do curso'), '2024-06-20');
    await userEvent.selectOptions(screen.getByLabelText('Categoria'), 'c1');
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const [values, sentFile] = onSubmit.mock.calls[0];
    expect(values).toMatchObject({ title: 'Curso X', hours: '07:30', startDate: '2024-03-10', endDate: '2024-06-20', categoryId: 'c1' });
    expect(sentFile.name).toBe('cert.pdf');
  });
});

describe('CertificateForm (campos)', () => {
  it('mostra apenas os campos definidos', () => {
    render(<CertificateForm categories={categories} onSubmit={vi.fn()} onCancel={() => {}} />);
    const labels = [...document.querySelectorAll('.field__label')].map((l) => l.textContent.replace('*', '').trim());
    expect(labels).toEqual(['Título', 'Categoria', 'Carga horária (horas)', 'Início do curso', 'Término do curso', 'Tags', 'Descrição']);
    expect(screen.getByLabelText('Selecionar arquivo do certificado')).toBeInTheDocument();
  });
});
