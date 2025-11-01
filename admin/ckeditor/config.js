/**
 * @license Copyright (c) 2003-2019, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see https://ckeditor.com/legal/ckeditor-oss-license
 */

CKEDITOR.editorConfig = function( config ) {
	// Define changes to default configuration here. For example:
	// config.language = 'fr';
	// config.uiColor = '#AADC6E';


     config.removeButtons = 'Underline,Subscript,Superscript';
  	config.htmlEncodeOutput = false;
  	config.entities = false;

  	// Set the most common block elements.
  	config.format_tags = 'p;h1;h2;h3;pre';

  	// Simplify the dialog windows.
  	config.removeDialogTabs = 'image:advanced;link:advanced';
  	config.extraPlugins = 'removeformat';
  	config.extraPlugins = 'youtube,grabimg';
  	config.basicEntities = false;
  	config.height = 300;

    config.filebrowserBrowseUrl = 'ckfinder/ckfinder.html';
    config.filebrowserImageBrowseUrl = 'ckfinder/ckfinder.html?type=Images';
    config.filebrowserFlashBrowseUrl = 'ckfinder/ckfinder.html?type=Flash';
    config.filebrowserUploadUrl = 'ckfinder/core/connector/php/connector.php?command=QuickUpload&type=Files';
    config.filebrowserImageUploadUrl = 'ckfinder/core/connector/php/connector.php?command=QuickUpload&type=Images';
    config.filebrowserFlashUploadUrl = 'ckfinder/core/connector/php/connector.php?command=QuickUpload&type=Flash';

     // The toolbar groups arrangement, optimized for two toolbar rows.
  	config.toolbarGroups = [
  		{ name: 'links' },
  		{ name: 'insert', groups: ['image', 'table', 'horizontalRule', 'youtube'] },
  		{ name: 'tools' },
  		{ name: 'document',	   groups: [ 'mode' ] },
  		{ name: 'others' },
  		{ name: 'basicstyles', groups: [ 'basicstyles', 'cleanup' ] },
  		{ name: 'paragraph',   groups: [ 'list', 'indent', 'blocks', 'align' ] },
  		{ name: 'styles' },
  		{ name: 'colors' },
  	];
};
