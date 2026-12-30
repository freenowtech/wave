import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { TabBar } from './TabBar';

describe('TabBar.Link', () => {
    it('focuses and activates an action without href once per key without submitting the form', async () => {
        const user = userEvent.setup();
        const onClick = jest.fn();
        const onSubmit = jest.fn(event => event.preventDefault());
        const { getByText, getByRole } = render(
            <form onSubmit={onSubmit}>
                <TabBar>
                    <TabBar.Link onClick={onClick} selected>
                        Online
                    </TabBar.Link>
                </TabBar>
            </form>
        );

        await user.tab();
        expect(getByText('Online')).toHaveFocus();
        expect(getByRole('button')).toHaveAttribute('type', 'button');
        await user.keyboard('{Enter}');
        expect(onClick).toHaveBeenCalledTimes(1);
        await user.keyboard(' ');
        expect(onClick).toHaveBeenCalledTimes(2);
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it('preserves native keyboard behavior for empty href and custom router links', async () => {
        const user = userEvent.setup();
        const onClick = jest.fn(event => event.preventDefault());
        const Route = (props: React.ComponentPropsWithoutRef<'a'>) => <a href="#route" {...props} />;
        const { getAllByRole } = render(
            <TabBar>
                <TabBar.Link href="" onClick={onClick}>
                    Home
                </TabBar.Link>
                <TabBar.Link as={Route} onClick={onClick} aria-current="page">
                    Route
                </TabBar.Link>
            </TabBar>
        );

        const links = getAllByRole('link');
        expect(links).toHaveLength(2);
        expect(links[0]).toHaveAttribute('href', '');
        expect(links[0]).not.toHaveAttribute('aria-current');
        expect(links[1]).toHaveAttribute('href', '#route');
        expect(links[1]).toHaveAttribute('aria-current', 'page');
        const checkLink = async (link: HTMLElement) => {
            await user.tab();
            expect(link).toHaveFocus();
            await user.keyboard(' ');
            expect(onClick).not.toHaveBeenCalled();
            await user.keyboard('{Enter}');
            expect(onClick).toHaveBeenCalledTimes(1);
            onClick.mockClear();
        };
        await checkLink(links[0]);
        await checkLink(links[1]);
    });

    it('renders with default props', () => {
        expect(render(<TabBar.Link href="#">Hello there</TabBar.Link>).container.firstChild).toMatchSnapshot();
    });

    it('has a bright color if selected', () => {
        expect(
            render(
                <TabBar.Link href="#" selected>
                    General macaroni
                </TabBar.Link>
            ).container.firstChild
        ).toMatchSnapshot();
    });
});
