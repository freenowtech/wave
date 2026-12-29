import React, { ReactNode, useContext, useRef, useState } from 'react';
import { CSSTransition } from 'react-transition-group';
import styled, { css } from 'styled-components';
import { variant } from 'styled-system';
import { Elevation } from '../../essentials';
import { theme } from '../../essentials/theme';
import { get } from '../../utils/themeGet';
import { getSemanticValue } from '../../utils/cssVariables';

export const ANIMATION_DURATION = 140;
const TRANSITION_KEY = 'banner-animation';

const fallDown = css`
    top: 0;

    &.${TRANSITION_KEY}-appear, &.${TRANSITION_KEY}-enter {
        opacity: 0;
        transform: translateY(-100%);
    }

    &.${TRANSITION_KEY}-appear-active, &.${TRANSITION_KEY}-enter-active {
        opacity: 1;
        transform: translateY(0);
    }

    &.${TRANSITION_KEY}-exit {
        opacity: 1;
        transform: translateY(0);
    }

    &.${TRANSITION_KEY}-exit-done, &.${TRANSITION_KEY}-exit-active {
        opacity: 0;
        transform: translateY(-100%);
    }
`;

const riseUp = css`
    bottom: 0;

    &.${TRANSITION_KEY}-appear, &.${TRANSITION_KEY}-enter {
        opacity: 0;
        transform: translateY(100%);
    }

    &.${TRANSITION_KEY}-appear-active, &.${TRANSITION_KEY}-enter-active {
        opacity: 1;
        transform: translateY(0);
    }

    &.${TRANSITION_KEY}-exit {
        opacity: 1;
        transform: translateY(0);
    }

    &.${TRANSITION_KEY}-exit-done, &.${TRANSITION_KEY}-exit-active {
        opacity: 0;
        transform: translateY(100%);
    }
`;

const bannerVariants = variant({
    variants: {
        info: {
            backgroundColor: getSemanticValue('background-surface-neutral-emphasized'),
            color: getSemanticValue('foreground-on-background-neutral')
        },
        success: {
            backgroundColor: getSemanticValue('background-surface-success-emphasized'),
            color: getSemanticValue('foreground-on-background-success')
        },
        danger: {
            backgroundColor: getSemanticValue('background-surface-danger-emphasized'),
            color: getSemanticValue('foreground-on-background-danger')
        }
    }
});

// Builds a comparable description of the banner content so a dismissed banner can
// tell whether the parent replaced it with different content.
const getContentSignature = (node: ReactNode): string => {
    if (node === null || node === undefined || typeof node === 'boolean') {
        return '';
    }

    if (typeof node === 'string' || typeof node === 'number') {
        return JSON.stringify(node);
    }

    if (Array.isArray(node)) {
        return `[${node.map(child => getContentSignature(child)).join(',')}]`;
    }

    if (React.isValidElement(node)) {
        const type = node.type as string | { displayName?: string; name?: string };
        const typeName = typeof type === 'string' ? type : type.displayName ?? type.name ?? 'component';
        const props = node.props as Record<string, unknown>;
        const propSignature = Object.keys(props)
            .filter(key => key !== 'children' && ['string', 'number', 'boolean'].includes(typeof props[key]))
            .sort()
            .map(key => `${key}=${JSON.stringify(props[key])}`)
            .join(' ');

        return `<${typeName} ${propSignature}>${getContentSignature(props.children as ReactNode)}</${typeName}>`;
    }

    return '';
};

type DismissFunc = () => void;

interface BannerProps {
    /**
     * Set banner position
     */
    position?: 'top' | 'bottom';
    /**
     * Set the appropriate background color, screen position, and animation.
     * @default info
     */
    variant?: 'info' | 'success' | 'danger';
    /**
     * A function child can be used instead of a React element. This function is
     * called a function to dismiss the banner, which can be used to trigger the
     * animation and unmount the component afterwards.
     * ```jsx
     *    <Banner>
     *        {dismiss => (
     *            <button onClick={() => dismiss()} />
     *        )}
     *    </Transition>
     * ```
     */
    children?: ReactNode | ((dismiss: DismissFunc) => ReactNode);
    /**
     * A function that will be called after the user has dismissed the banner and
     * the banner has disappeared.
     */
    onClose?: () => void;
}

const getBannerPosition = (props: BannerProps) => {
    if (props.position) {
        return props.position === 'top' ? fallDown : riseUp;
    }

    return props.variant === 'danger' ? fallDown : riseUp;
};

const AnimatedBanner = styled.div.attrs({ theme })<BannerProps>`
    overflow: auto;
    box-sizing: border-box;
    padding: ${get('space.3')};
    background-color: ${getSemanticValue('background-surface-neutral-emphasized')};
    color: ${getSemanticValue('foreground-on-background-info')};

    position: fixed;
    left: 0;
    width: 100%;
    z-index: ${Elevation.BANNER};

    transition: transform ${ANIMATION_DURATION}ms ease-out, opacity ${ANIMATION_DURATION * 0.75}ms ease;

    ${props => getBannerPosition(props)}

    ${bannerVariants}
`;

const DismissContext = React.createContext<DismissFunc>(() => {});

const useBannerDismiss: () => DismissFunc = () => {
    const dismiss = useContext(DismissContext);

    if (dismiss === undefined) {
        throw new Error('useBannerDismiss must be used within a <Banner />');
    }

    return dismiss;
};

const Banner: React.FC<BannerProps> = ({ children, onClose, ...rest }: BannerProps) => {
    const [visible, setVisible] = useState(true);
    const dismissedContent = useRef<string | null>(null);
    const contentSignature = getContentSignature([
        typeof children === 'function' ? children(() => {}) : children,
        rest.variant,
        rest.position
    ]);

    // A dismissed banner stays hidden, unless the parent reuses it for different
    // content (for example the next banner in a queue), in which case it is shown again.
    if (!visible && dismissedContent.current !== null && dismissedContent.current !== contentSignature) {
        dismissedContent.current = null;
        setVisible(true);
    }

    const dismissFunction = () => {
        dismissedContent.current = contentSignature;
        setVisible(false);
        if (onClose) {
            setTimeout(() => onClose(), ANIMATION_DURATION);
        }
    };

    const renderChildren = () => {
        if (typeof children === 'function') {
            return children(dismissFunction);
        }

        return children;
    };

    return (
        <CSSTransition in={visible} classNames={TRANSITION_KEY} timeout={ANIMATION_DURATION} unmountOnExit appear>
            <AnimatedBanner {...rest}>
                <DismissContext.Provider value={dismissFunction}>{renderChildren()}</DismissContext.Provider>
            </AnimatedBanner>
        </CSSTransition>
    );
};

export { Banner, BannerProps, useBannerDismiss, DismissFunc };
