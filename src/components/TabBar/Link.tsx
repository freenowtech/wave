import React, { ComponentPropsWithoutRef } from 'react';
import styled, { css } from 'styled-components';
import { Spaces } from '../../essentials';
import { theme } from '../../essentials/theme';
import { get } from '../../utils/themeGet';
import { getSemanticValue } from '../../utils/cssVariables';

interface LinkProps extends ComponentPropsWithoutRef<'a'> {
    /**
     * Indicates that the link is currently selected
     * @default false
     */
    selected?: boolean;

    /**
     * Override the default active class name (see react-router)
     */
    activeClassName?: string;

    /**
     * Replace the rendered component with an HTML tag or another component
     * Defaults to a button for actions without href and an anchor otherwise.
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    as?: keyof JSX.IntrinsicElements | React.ComponentType<any>;
}

const DEFAULT_ACTIVE_CLASS_NAME = 'active';

const UnderLine = styled.div`
    background-color: transparent;
    height: 0.1875rem;
    margin-top: ${Spaces[1]};
`;

const InnerLink = styled.a.attrs({ theme })<LinkProps & { $isAction: boolean }>`
    color: ${getSemanticValue('foreground-neutral-emphasized')};
    cursor: pointer;
    font-size: ${get('fontSizes.1')};
    font-weight: ${get('fontWeights.semibold')};
    font-family: ${get('fonts.normal')};
    margin-right: ${Spaces[3]};
    text-decoration: none;

    ${props =>
        props.$isAction &&
        css`
            background: none;
            border: 0;
            padding: 0;
            line-height: inherit;

            ${UnderLine} {
                display: block;
            }
        `}

    &:last-child {
        margin-right: 0;
    }

    &.${props => (props.activeClassName ? props.activeClassName : DEFAULT_ACTIVE_CLASS_NAME)} {
        color: ${getSemanticValue('foreground-accent-default')};

        ${UnderLine} {
            background-color: ${getSemanticValue('foreground-accent-default')};
        }
    }
`;

const Link: React.FC<LinkProps> = ({ children, selected, ...rest }: LinkProps) => {
    const isAction = !rest.as && rest.href == null && Boolean(rest.onClick);
    const combinedClassNames = [rest.className];

    if (selected) {
        combinedClassNames.push(rest.activeClassName ? rest.activeClassName : DEFAULT_ACTIVE_CLASS_NAME);
    }

    return (
        <InnerLink
            {...rest}
            $isAction={isAction}
            as={isAction ? 'button' : rest.as}
            type={isAction ? 'button' : rest.type}
            className={combinedClassNames.join(' ')}
        >
            {children}
            <UnderLine as={isAction ? 'span' : 'div'} />
        </InnerLink>
    );
};

export { Link, LinkProps };
