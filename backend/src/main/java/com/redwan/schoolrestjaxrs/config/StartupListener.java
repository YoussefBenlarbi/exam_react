package com.redwan.schoolrestjaxrs.config;

import jakarta.inject.Inject;
import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;

@WebListener
public class StartupListener implements ServletContextListener {

    @Inject
    private DataInitializer dataInitializer;

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        dataInitializer.init();
    }
}

