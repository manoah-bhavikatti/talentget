import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from '../../../../src/components/ui/button';

describe('Button Component', () => {
    it('renders correctly with default props', () => {
        render(<Button>Click Me</Button>);
        const buttonElement = screen.getByRole('button', { name: /click me/i });
        expect(buttonElement).toBeInTheDocument();
        expect(buttonElement).toHaveClass('bg-primary'); // Default variant
    });

    it('applies the correct variant classes', () => {
        render(<Button variant="destructive">Delete</Button>);
        const buttonElement = screen.getByRole('button', { name: /delete/i });
        expect(buttonElement).toHaveClass('bg-destructive text-destructive-foreground');
    });

    it('applies the correct size classes', () => {
        render(<Button size="lg">Large</Button>);
        const buttonElement = screen.getByRole('button', { name: /large/i });
        expect(buttonElement).toHaveClass('h-11 rounded-md px-8');
    });

    it('handles onClick events', () => {
        const handleClick = vi.fn();
        render(<Button onClick={handleClick}>Submit</Button>);

        fireEvent.click(screen.getByRole('button', { name: /submit/i }));
        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('is disabled when disabled prop is true', () => {
        const handleClick = vi.fn();
        render(<Button disabled onClick={handleClick}>Disabled</Button>);

        const buttonElement = screen.getByRole('button', { name: /disabled/i });
        expect(buttonElement).toBeDisabled();

        fireEvent.click(buttonElement);
        expect(handleClick).not.toHaveBeenCalled();
    });

    it('renders as a child element when asChild is true', () => {
        render(
            <Button asChild>
                <a href="/test">Link Button</a>
            </Button>
        );

        const linkElement = screen.getByRole('link', { name: /link button/i });
        expect(linkElement).toBeInTheDocument();
        expect(linkElement).toHaveAttribute('href', '/test');
    });
});
