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
            $.each(data.result.files, function (index, file) {
                $("#list_imgs").append('<li data-id="'+file.id+'"><p class="move"><img src="'+file.thumbnailUrl+'" alt="'+file.url+'"></p><span><a href="#" title="Xem ảnh"><i class="fas fa-search-plus"></i></a><a class="copy_img" href="#" title="Copy url"><i class="far fa-copy"></i></a><a class="delete_img" href="#" title="Xóa ảnh"><i class="far fa-trash-alt"></i></a><a class="add_youtube" href="#" title="Mã Youtube"><i class="fab fa-youtube-square"></i></a></span></li>');
            });

            //setup effect
            $('#progress').css('opacity', 0);
            $('#progress .bar').css('width', 0);

            setImageOrder();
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

    $("#list_imgs").sortable({
        nested: false,
        handle: ".move",
        onDrop: function ($item, container, _super) {
            setImageOrder();
            _super($item, container);
        }
    });

    $('#list_imgs').on('click', 'li span a.delete_img', function(e) {
        e.preventDefault();
        if (confirm('Bạn chắc chắn muốn xóa ảnh này?')) {
            var that = $(this);
            $.ajax({
                url: "attachment/delete?id="+that.parents('li').data("id"),
                method: "POST",
                dataType: 'json',
                success: function(data) {
                    if (!data.status)
                        alert("Xóa ảnh không thành công!");
                    else
                        that.parents('li').remove();
                }
            });
        }
    });

    if ($("#list_imgs li").length > 0 && !$('#path_placeholder').val()) {
        $("#list_imgs li").each(function(index, ele) {
            if (index == 0) {
                $('#path_placeholder').val($(ele).find("img").attr("alt"));
            }
        });
    }

    $('#add-youtube-code').on('click', '#change-code', function(e) {
        var that = $(this);
        var id=$('#add-youtube-code').find('input').attr('data-id');
        var value=$('#add-youtube-code').find('input').val();
        console.log(id);
        console.log(value);
        $.ajax({
            url: "attachment/saveyoutube",
            method: "POST",
            dataType: 'json',
            data:{ id:id,value:value},
            success: function(data) {
                if(data==1){
                    alert("Thêm mã Youtube thành công!");
                    $("#list_imgs li[data-id='" + id + "']").attr('data-content',value);
                    console.log("[data-id='" + id + "']");
                    $("#add-youtube-code .close-modal").trigger("click");

                }
                else{
                    alert("Có lỗi xảy ra. Vui lòng thử lại!");
                }

            }
        });

        // $('#add-youtube-code').modal('show');
    });
    $('#list_imgs').on('click', 'li span a.add_youtube', function(e) {
        e.preventDefault();
        var that = $(this);
        $('#add-youtube-code').find('input').attr('data-id',that.parents('li').data("id"));
        console.log(that.parents('li').data("id"));
        $.ajax({
            url: "attachment/returnyoutube",
            method: "POST",
            dataType: 'json',
            data:{ id:that.parents('li').data("id")},
            success: function(data) {
                console.log(data);
                $('#add-youtube-code').find('input').val(data);

            }
        });
        $('#add-youtube-code').modal('show');
    });
});


function setImageOrder() {
    var ids_arr = [];
    $("#list_imgs li").each(function(index, ele) {
        if (index == 0) {
            $('#path_placeholder').val($(ele).find("img").attr("alt"));
        }

        ids_arr.push($(ele).data("id"));
    });

    $.ajax({
        url: "attachment/update",
        method: "POST",
        data: { ids_str: ids_arr.join() },
        success: function(data) {
            if (!data.status)
                alert("Thiết lập ảnh không thành công!");
        }
    });
}
