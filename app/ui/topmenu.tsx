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

const viewPage = (view: SearchViewType): Page => ({ url: `/view/${view.id}`, title: view.name, mobileVisible: true })

const pages: Page[] = [
  { url: '/recipe', title: 'Recept', mobileVisible: true },
  { url: '/recipe/add', title: 'Nytt recept', mobileVisible: true },
  { url: '/plan', title: 'Planering', mobileVisible: false },
]

const submenuPages: Page[] = [
  { url: '/ingredients', title: 'Ingredienser', mobileVisible: false },
  { url: '/tags', title: 'Taggar', mobileVisible: false },
  { url: '/cuisines', title: 'Kök', mobileVisible: false },
]

export default function TopMenu() {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [viewsAnchor, setViewsAnchor] = useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(menuAnchor);
  const isViewsMenuOpen = Boolean(viewsAnchor);
  const isAuthenticated = useAuthState();
  const { views = [] } = useViews(isAuthenticated);

  const topViewPages = views.filter((view) => view.showInTopMenu).map(viewPage);
  const otherViewPages = views.filter((view) => !view.showInTopMenu).map(viewPage);
  const openMenu = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const closeMenu = () => {
    setMenuAnchor(null);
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
                <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                  <IconButton
                    size="small"
                    aria-label="more menu items"
                    aria-controls={isMenuOpen ? 'topmenu-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={isMenuOpen ? 'true' : undefined}
                    onClick={openMenu}
                    color="inherit"
                  >
                    <MenuIcon />
                  </IconButton>
                  <Menu
                    id="topmenu-menu"
                    anchorEl={menuAnchor}
                    open={isMenuOpen}
                    onClose={closeMenu}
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
                    {pages.filter((page) => !page.mobileVisible).map((page) => (
                      <MenuItem
                        key={page.url}
                        component="a"
                        href={page.url}
                        onClick={closeMenu}
                        sx={{ display: { xs: 'flex', md: 'none' } }}
                      >
                        {page.title}
                      </MenuItem>
                    ))}
                    {otherViewPages.length > 0 && (
                      <MenuItem disabled sx={{ display: { xs: 'flex', md: 'none' }, opacity: 1, fontWeight: 600 }}>
                        Vyer
                      </MenuItem>
                    )}
                    {otherViewPages.map((page) => (
                      <MenuItem
                        key={page.url}
                        component="a"
                        href={page.url}
                        onClick={closeMenu}
                        sx={{ display: { xs: 'flex', md: 'none' }, pl: 4 }}
                      >
                        {page.title}
                      </MenuItem>
                    ))}
                    {submenuPages.map((page) => (
                      <MenuItem
                        key={page.url}
                        component="a"
                        href={page.url}
                        onClick={closeMenu}
                      >
                        {page.title}
                      </MenuItem>
                    ))}
                  </Menu>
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
                  </Box>

                  {/* small screen menu */}
                  <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                    { /* mobile visible buttons */ }
                    {[...pages.filter((page) => page.mobileVisible), ...topViewPages].map((page: Page) => (
                      <Button
                        key={page.url}
                        color="inherit"
                        href={page.url}
                        size="small"
                      >
                        {page.title}
                      </Button>
                    ))}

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

