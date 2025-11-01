/*
 * jQuery File Upload Plugin JS Example
 * https://github.com/blueimp/jQuery-File-Upload
 *
 * Copyright 2010, Sebastian Tschan
 * https://blueimp.net
 *
 * Licensed under the MIT license:
 * https://opensource.org/licenses/MIT
 */

/* global $, window */

$(function () {
    'use strict';

    $('#fileupload').fileupload({
        dataType: 'json',
        acceptFileTypes: /(\.|\/)(gif|jpe?g|png)$/i,
        done: function (e, data) {

            //setup effect
            $('#progress').css('opacity', 0);
            $('#progress .bar').css('width', 0);

        },
        start: function(e) {
            //setup effect
            $('#progress').css('opacity', 1);
        },
        progressall: function (e, data) {
            //setup effect
            var progress = parseInt(data.loaded / data.total * 100, 10);
            $('#progress .bars').css('width',progress + '%');
        },
    });

});
