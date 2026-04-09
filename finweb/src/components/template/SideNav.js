import React, { memo } from 'react'
import classNames from 'classnames'
import { useSelector } from 'react-redux'

import { ScrollBar } from 'components/ui'
import Logo from 'components/template/Logo'
import VerticalMenuContent from 'components/template/VerticalMenuContent'
import useResponsive from 'utils/hooks/useResponsive'

import {
    SIDE_NAV_WIDTH,
    SIDE_NAV_COLLAPSED_WIDTH,
    NAV_MODE_DARK,
    NAV_MODE_THEMED,
    NAV_MODE_TRANSPARENT,
    LOGO_X_GUTTER,
    HEADER_HEIGHT_CLASS,
} from 'constants/theme.constant'

import navigationConfig from 'configs/navigation.config'

const expandedStyle = {
    width: SIDE_NAV_WIDTH,
    minWidth: SIDE_NAV_WIDTH,
}

const collapsedStyle = {
    width: SIDE_NAV_COLLAPSED_WIDTH,
    minWidth: SIDE_NAV_COLLAPSED_WIDTH,
}

const SideNav = () => {
    const themeColor = useSelector((state) => state.theme.themeColor)
    const primaryColorLevel = useSelector(
        (state) => state.theme.primaryColorLevel
    )
    const navMode = useSelector((state) => state.theme.navMode)
    const mode = useSelector((state) => state.theme.mode)
    const direction = useSelector((state) => state.theme.direction)
    const currentRouteKey = useSelector(
        (state) => state.base.common.currentRouteKey
    )
    const sideNavCollapse = useSelector(
        (state) => state.theme.layout.sideNavCollapse
    )
    const userAuthority = useSelector((state) => state.auth.user.authority)

    const { larger } = useResponsive()

    if (!larger.md) return null

    const isCollapsed = sideNavCollapse

    const sideNavClasses = classNames(
        'side-nav h-screen flex flex-col transition-all duration-300 ease-in-out overflow-hidden',
        {
            'side-nav-expand': !isCollapsed,
            [`side-nav-${navMode}`]: navMode !== NAV_MODE_THEMED,
            [`bg-${themeColor}-${primaryColorLevel}`]:
                navMode === NAV_MODE_THEMED,
        }
    )

    const logoMode = () => {
        if (navMode === NAV_MODE_THEMED) return NAV_MODE_DARK
        if (navMode === NAV_MODE_TRANSPARENT) return mode
        return navMode
    }

    const logoType = isCollapsed ? 'streamline' : 'full'
    const logoGutter = isCollapsed ? '' : LOGO_X_GUTTER

    const menuContent = (
        <VerticalMenuContent
            navMode={navMode}
            collapsed={isCollapsed}
            navigationTree={navigationConfig}
            routeKey={currentRouteKey}
            userAuthority={userAuthority}
            direction={direction}
        />
    )

    return (
        <div
            style={isCollapsed ? collapsedStyle : expandedStyle}
            className={sideNavClasses}
        >
            <div
                className={classNames(
                    'side-nav-header border-b border-gray-200/80 dark:border-gray-700/80 flex-shrink-0',
                    HEADER_HEIGHT_CLASS,
                    isCollapsed
                        ? 'flex items-center justify-center px-0'
                        : 'flex items-center px-4'
                )}
            >
                <Logo
                    mode={logoMode()}
                    type={logoType}
                    gutter={logoGutter}
                    className="flex items-center justify-center h-full"
                />
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
                {isCollapsed ? (
                    <div className="side-nav-content py-4 px-3">
                        {menuContent}
                    </div>
                ) : (
                    <div className="side-nav-content h-full">
                        <ScrollBar
                            autoHide
                            direction={direction}
                            className="h-full"
                        >
                            {menuContent}
                        </ScrollBar>
                    </div>
                )}
            </div>
        </div>
    )
}

export default memo(SideNav)
