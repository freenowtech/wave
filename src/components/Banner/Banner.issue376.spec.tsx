import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { ANIMATION_DURATION, Banner } from './Banner';

const Queue: React.FC<{ items: string[] }> = ({ items }) => {
    const [queue, setQueue] = React.useState(items);
    const current = queue[0];

    if (!current) {
        return null;
    }

    return (
        <Banner onClose={() => setQueue(q => q.slice(1))}>
            {dismiss => (
                <>
                    <span>{current}</span>
                    <button type="button" onClick={dismiss}>
                        close
                    </button>
                </>
            )}
        </Banner>
    );
};

describe('Banner queue reuse (#376)', () => {
    it('shows the next queued banner after the previous one is dismissed', async () => {
        jest.useFakeTimers();
        const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

        render(<Queue items={['first banner', 'second banner']} />);

        expect(screen.getByText('first banner')).toBeInTheDocument();

        await user.click(screen.getByText('close'));
        act(() => {
            jest.advanceTimersByTime(ANIMATION_DURATION + 50);
        });

        expect(screen.queryByText('first banner')).not.toBeInTheDocument();
        expect(screen.getByText('second banner')).toBeInTheDocument();
    });

    it('stays dismissed when the parent keeps rendering the same banner', async () => {
        jest.useFakeTimers();
        const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
        const onClose = jest.fn();

        render(
            <Banner onClose={onClose}>
                {dismiss => (
                    <>
                        <span>only banner</span>
                        <button type="button" onClick={dismiss}>
                            close
                        </button>
                    </>
                )}
            </Banner>
        );

        await user.click(screen.getByText('close'));
        act(() => {
            jest.advanceTimersByTime(ANIMATION_DURATION + 50);
        });
        act(() => {
            jest.advanceTimersByTime(500);
        });

        expect(onClose).toHaveBeenCalled();
        expect(screen.queryByText('only banner')).not.toBeInTheDocument();
    });
});
