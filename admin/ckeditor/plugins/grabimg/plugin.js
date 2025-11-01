(function () {
  //Section 1 : Code to execute when the toolbar button is pressed
  var f = {
      exec: function (editor) {
        if ($('.cke_button__grabimg_label').css('display') == 'block')
          return;

        var dataText = editor.getData();

        var url = window.location.href;
        url = url.substring(0, url.indexOf("admin/"));
        url = url + "admin/site/grab-img";

        $('.cke_button__grabimg_label').css('display', 'block');
        $('.cke_button__grabimg_label').text('Downloading...');

        // Load data asynchronously.
        jQuery.ajax({
            url: url,
            type: "POST",
            dataType: 'json',
            data: {
              text: dataText
            },
            success: function (data) {
              $('.cke_button__grabimg_label').css('display', 'none');

              if (data.totalImg <= 0) {
                alert("Không tìm thấy ảnh nào để tải về.")
              } else {
                alert(`Đã tải về thành công ${data.totalImg} ảnh.`);
                editor.setData(data.content);
              }
            }
        });
        
      },
    },
    //Section 2 : Create the button and add the functionality to it
    b = "grabimg";

  CKEDITOR.plugins.add(b, {
    init: function (editor) {
      editor.addCommand(b, f);
      editor.ui.addButton("grabimg", {
        label: "Download Img",
        icon: this.path + "cloud-download.png",
        command: b,
      });
    },
  });
})();
