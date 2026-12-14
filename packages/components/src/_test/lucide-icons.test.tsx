// @vitest-environment jsdom
/**
 * Lucide icons with the real lucide-react installed.
 *
 * The component tests stub lucide-react and only cover the glyph fallback. A
 * broken loader would therefore look exactly like "lucide is not installed" and
 * pass. These tests assert that the real icon replaces the glyph.
 */
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';

import { Checkbox } from '../Checkbox/Checkbox';
import { HelpText } from '../HelpText/HelpText';
import { Select, SelectTrigger, SelectContent, SelectItem } from '../Select/Select';
import { ToastProvider, useToast, type ToastType } from '../Toast/Toast';

const expectIconInsteadOf = async (glyphTestId: string, icons: number) => {
    await waitFor(() => {
        expect(screen.queryByTestId(glyphTestId)).toBeNull();
    });
    const svgs = document.querySelectorAll('svg.lucide');
    expect(svgs).toHaveLength(icons);
    svgs.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
};

const ToastTrigger = ({ type }: { type: ToastType }) => {
    const { addToast } = useToast();
    return (
        <button type="button" onClick={() => addToast({ title: 'Hi', type, duration: Infinity })}>
            Trigger
        </button>
    );
};

describe('lucide-react installed', () => {
    afterEach(() => { cleanup(); });

    it('Checkbox renders the Check icon', async () => {
        render(<Checkbox label="Accept" checked onCheckedChange={() => {}} />);
        await expectIconInsteadOf('checkbox-fallback-glyph', 1);
    });

    it.each([
        ['default', 'helptext-info-fallback-glyph'],
        ['error', 'helptext-error-fallback-glyph'],
    ] as const)('HelpText variant=%s renders its icon', async (variant, glyphTestId) => {
        render(<HelpText id="ht" variant={variant} showIcon>Help</HelpText>);
        await expectIconInsteadOf(glyphTestId, 1);
    });

    it('Select renders the chevron and the selected check', async () => {
        render(
            <Select value="a" onChange={() => {}}>
                <SelectTrigger>A</SelectTrigger>
                <SelectContent>
                    <SelectItem value="a">A</SelectItem>
                    <SelectItem value="b">B</SelectItem>
                </SelectContent>
            </Select>
        );
        fireEvent.click(screen.getByRole('button'));
        await expectIconInsteadOf('select-chevron-fallback-glyph', 2);
        expect(screen.queryByTestId('select-check-fallback-glyph')).toBeNull();
    });

    it.each(['info', 'success', 'warning', 'error'] as const)('Toast type=%s renders its icon and the close icon', async (type) => {
        render(
            <ToastProvider>
                <ToastTrigger type={type} />
            </ToastProvider>
        );
        fireEvent.click(screen.getByText('Trigger'));
        await expectIconInsteadOf(`toast-${type}-fallback-glyph`, 2);
        expect(screen.queryByTestId('toast-close-fallback-glyph')).toBeNull();
    });
});
