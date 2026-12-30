'use client';

import { useState } from 'react';

import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MenuIcon from '@mui/icons-material/Menu';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Image from 'next/image';

import { useAuthState } from '../backend/auth';
import { useViews } from '../backend/view';
import type { SearchViewType } from '../types/view';

type Page = {
  url: string;
  title: string;
  mobileVisible: boolean;
}

const viewPage = (view: SearchViewType): Page => ({ url: `/view/${view.id}`, title: view.name, mobileVisible: false })

const pages: Page[] = [
  { url: '/recipe', title: 'Recept', mobileVisible: true },
  { url: '/recipe/add', title: 'Nytt recept', mobileVisible: true },
  { url: '/plan', title: 'Planering', mobileVisible: true },
]

const submenuPages: Page[] = [
  { url: '/ingredients', title: 'Ingredienser', mobileVisible: false },
  { url: '/tags', title: 'Taggar', mobileVisible: false },
  { url: '/cuisines', title: 'Kök', mobileVisible: false },
]

export default function TopMenu() {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [submenuAnchor, setSubmenuAnchor] = useState<null | HTMLElement>(null);
  const [viewsAnchor, setViewsAnchor] = useState<null | HTMLElement>(null);
  const isMobileMenuOpen = Boolean(menuAnchor);
  const isSubmenuOpen = Boolean(submenuAnchor);
  const isViewsMenuOpen = Boolean(viewsAnchor);
  const isAuthenticated = useAuthState();
  const { views = [] } = useViews(isAuthenticated);

  const topViewPages = views.filter((view) => view.showInTopMenu).map(viewPage);
  const otherViewPages = views.filter((view) => !view.showInTopMenu).map(viewPage);
  const allViewPages = [...topViewPages, ...otherViewPages];

  const mobileVisiblePages = pages.filter((page) => page.mobileVisible);

  const openMobileMenu = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const closeMobileMenu = () => {
    setMenuAnchor(null);
  };

  const openSubmenu = (event: React.MouseEvent<HTMLElement>) => {
    setSubmenuAnchor(event.currentTarget);
  };

  const closeSubmenu = () => {
    setSubmenuAnchor(null);
  };

  return (
    <div>
      <AppBar position="static">
        <Container>
          <Toolbar
            sx={{
              flexWrap: { xs: 'wrap', md: 'nowrap' },
              py: { xs: 1, md: 0 },
              gap: 1,
            }}
          >
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', mr: 2, flexShrink: 0 }}>
              <Image src="/icon.png" alt="Cookbook icon" width={36} height={36} priority />
            </Box>

            { isAuthenticated && (
              <>
                <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
                  {/* large screen menu */}
                  <Box sx={{ display: { xs: 'none', md: 'flex' }, flexWrap: 'wrap' }}>
                    {[...pages, ...topViewPages].map((page : Page) => (
                      <Button
                        key={page.url}
                        color="inherit"
                        href={page.url}
                      >
                        {page.title}
                      </Button>
                    ))}
                    {otherViewPages.length > 0 && (
                      <>
                        <Button
                          color="inherit"
                          aria-controls={isViewsMenuOpen ? 'topmenu-desktop-views' : undefined}
                          aria-haspopup="true"
                          aria-expanded={isViewsMenuOpen ? 'true' : undefined}
                          onClick={(event) => setViewsAnchor(event.currentTarget)}
                          endIcon={<ArrowDropDownIcon />}
                        >
                          Vyer
                        </Button>
                        <Menu
                          id="topmenu-desktop-views"
                          anchorEl={viewsAnchor}
                          open={isViewsMenuOpen}
                          onClose={() => setViewsAnchor(null)}
                          anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'left',
                          }}
                          transformOrigin={{
                            vertical: 'top',
                            horizontal: 'left',
                          }}
                        >
                          {otherViewPages.map((page: Page) => (
                            <MenuItem
                              key={page.url}
                              component="a"
                              href={page.url}
                              onClick={() => setViewsAnchor(null)}
                            >
                              {page.title}
                            </MenuItem>
                          ))}
                        </Menu>
                      </>
                    )}
                    <Button
                      color="inherit"
                      aria-controls={isSubmenuOpen ? 'topmenu-desktop-submenu' : undefined}
                      aria-haspopup="true"
                      aria-expanded={isSubmenuOpen ? 'true' : undefined}
                      onClick={openSubmenu}
                      endIcon={<ArrowDropDownIcon />}
                    >
                      Mer
                    </Button>
                    <Menu
                      id="topmenu-desktop-submenu"
                      anchorEl={submenuAnchor}
                      open={isSubmenuOpen}
                      onClose={closeSubmenu}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                      }}
                    >
                      {submenuPages.map((page: Page) => (
                        <MenuItem
                          key={page.url}
                          component="a"
                          href={page.url}
                          onClick={closeSubmenu}
                        >
                          {page.title}
                        </MenuItem>
                      ))}
                    </Menu>
                  </Box>

                  {/* small screen menu */}
                  <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 0.5 }}>
                    { /* hamburger dropdown */}
                    <IconButton
                      size="small"
                      aria-label="more menu items"
                      aria-controls={isMobileMenuOpen ? 'topmenu-mobile-menu' : undefined}
                      aria-haspopup="true"
                      aria-expanded={isMobileMenuOpen ? 'true' : undefined}
                      onClick={openMobileMenu}
                      color="inherit"
                    >
                      <MenuIcon />
                    </IconButton>

                    { /* mobile visible buttons */ }
                    {mobileVisiblePages.map((page: Page) => (
                      <Button
                        key={page.url}
                        color="inherit"
                        href={page.url}
                        size="small"
                      >
                        {page.title}
                      </Button>
                    ))}

                    { /* mobile dropdown menu */ }
                    <Menu
                      id="topmenu-mobile-menu"
                      anchorEl={menuAnchor}
                      open={isMobileMenuOpen}
                      onClose={closeMobileMenu}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                      }}
                      keepMounted
                    >
                      {allViewPages.length > 0 && (
                        <MenuItem disabled sx={{ opacity: 1, fontWeight: 600 }}>
                          Vyer
                        </MenuItem>
                      )}
                      {allViewPages.map((page: Page) => (
                        <MenuItem
                          key={page.url}
                          component="a"
                          href={page.url}
                          onClick={closeMobileMenu}
                          sx={{ pl: 4 }}
                        >
                          {page.title}
                        </MenuItem>
                      ))}
                      <MenuItem disabled sx={{ opacity: 1, fontWeight: 600 }}>
                        Mer
                      </MenuItem>
                      {submenuPages.map((page: Page) => (
                        <MenuItem
                          key={page.url}
                          component="a"
                          href={page.url}
                          onClick={closeMobileMenu}
                          sx={{ pl: 4 }}
                        >
                          {page.title}
                        </MenuItem>
                      ))}
                    </Menu>
                  </Box>
                </Box>
              </>
            )}
          </Toolbar>
        </Container>
      </AppBar>
    </div>
  )
}

